const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_API_URL = 'https://api.openweathermap.org/data/2.5/forecast';
const AIR_POLLUTION_API_URL =
  'https://api.openweathermap.org/data/2.5/air_pollution';
const GEO_API_URL = 'https://api.openweathermap.org/geo/1.0/direct';
const NOMINATIM_API_URL = 'https://nominatim.openstreetmap.org/search';

const COMPASS_DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

export const formatWindDirection = (deg) => {
  if (typeof deg !== 'number' || !Number.isFinite(deg)) {
    return '--';
  }
  const normalized = ((deg % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return `${COMPASS_DIRECTIONS[index]} (${Math.round(normalized)}°)`;
};

export const convertTemp = (celsius, unit) => {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) {
    return null;
  }
  return unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
};

export const formatTemp = (celsius, unit = 'C', decimals = 1) => {
  const converted = convertTemp(celsius, unit);
  return converted !== null ? `${converted.toFixed(decimals)}°${unit}` : '--';
};

/**
 * Convert a Unix timestamp (seconds) into the city's exact local hh:mm AM/PM time
 * using UTC math (unixSeconds + timezoneOffsetSeconds) * 1000 with timeZone: 'UTC'.
 */
export const formatCityTime = (
  unixSeconds,
  timezoneOffsetSeconds = 0,
  { includeMinutes = true } = {}
) => {
  if (typeof unixSeconds !== 'number' || Number.isNaN(unixSeconds)) {
    return '--';
  }
  const localDate = new Date((unixSeconds + timezoneOffsetSeconds) * 1000);

  if (!includeMinutes) {
    return localDate.toLocaleTimeString('en-US', {
      hour: 'numeric',
      hour12: true,
      timeZone: 'UTC',
    });
  }

  return localDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });
};

/**
 * Compute Damerau-Levenshtein edit distance (treats adjacent transpositions as cost 1).
 */
export const levenshteinDistance = (a, b) => {
  const s1 = String(a ?? '').toLowerCase();
  const s2 = String(b ?? '').toLowerCase();
  const len1 = s1.length;
  const len2 = s2.length;

  if (len1 === 0) return len2;
  if (len2 === 0) return len1;

  const dp = Array.from({ length: len1 + 1 }, () => new Array(len2 + 1).fill(0));

  for (let i = 0; i <= len1; i += 1) dp[i][0] = i;
  for (let j = 0; j <= len2; j += 1) dp[0][j] = j;

  for (let i = 1; i <= len1; i += 1) {
    for (let j = 1; j <= len2; j += 1) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );

      if (
        i > 1 &&
        j > 1 &&
        s1[i - 1] === s2[j - 2] &&
        s1[i - 2] === s2[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }

  return dp[len1][len2];
};

const computeNameSimilarity = (queryVariants, item) => {
  const variants = Array.isArray(queryVariants)
    ? queryVariants
    : [queryVariants];
  const candidateNames = [item.name, item.local_names?.en].filter(Boolean);
  let best = 0;

  for (const variant of variants) {
    const q = String(variant ?? '').trim().toLowerCase();
    if (!q) continue;

    for (const rawName of candidateNames) {
      const name = rawName.trim().toLowerCase();
      if (!name) continue;
      if (q === name) return 1;

      const maxLen = Math.max(q.length, name.length);
      const dist = levenshteinDistance(q, name);
      let score = 1 - dist / maxLen;

      if (q.length >= 3 && name.startsWith(q.slice(0, 3))) {
        score += 0.08;
      }
      best = Math.max(best, Math.min(1, score));
    }
  }

  return best;
};

/**
 * Normalize common Indian English spelling variations (e.g., "ee" -> "i",
 * "oo" -> "u", "z" -> "j", repeated vowels/consonants) into canonical query text.
 */
export const normalizeIndianPhonetics = (query) => {
  if (typeof query !== 'string') {
    return '';
  }

  return query
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/ee+/g, 'i')
    .replace(/ii+/g, 'i')
    .replace(/oo+/g, 'u')
    .replace(/uu+/g, 'u')
    .replace(/aa+/g, 'a')
    .replace(/ph/g, 'f')
    .replace(/z/g, 'j')
    .replace(/([a-z])\1+/g, '$1');
};

/**
 * Generate deduplicated phonetic and Indian-English spelling variants for a query
 * (e.g., "samsteepur" -> ["samstipur", "samastipur"], "hazipur" -> ["hajipur"]).
 */
export const generatePhoneticQueries = (query) => {
  const raw = String(query ?? '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!raw) {
    return [];
  }

  const variants = new Set();
  const addVariant = (value) => {
    const cleaned = value.trim().replace(/\s+/g, ' ');
    if (cleaned.length >= 2 && cleaned !== raw) {
      variants.add(cleaned);
    }
  };

  const basePhonetic = normalizeIndianPhonetics(raw);
  addVariant(basePhonetic);

  const vowelNormalized = raw
    .replace(/ee+/g, 'i')
    .replace(/oo+/g, 'u')
    .replace(/aa+/g, 'a');
  addVariant(vowelNormalized);

  const seeds = Array.from(new Set([basePhonetic, vowelNormalized, raw])).filter(
    Boolean
  );

  for (const seed of seeds) {
    if (seed.includes('z')) {
      addVariant(seed.replace(/z/g, 'j'));
      addVariant(seed.replace(/z/g, 'gh'));
    }
    if (seed.includes('j')) {
      addVariant(seed.replace(/j/g, 'z'));
    }
    if (seed.startsWith('g') && !seed.startsWith('gh')) {
      addVariant(`gh${seed.slice(1)}`);
    }
    if (/^b(?![h])/.test(seed)) {
      addVariant(`bh${seed.slice(1)}`);
    }
    // Recover dropped 'a' inside heavy medial consonant clusters (e.g. "samstipur" -> "samastipur", "banglore" -> "bangalore")
    const ASPIRATED_DIGRAPHS = ['gh', 'bh', 'dh', 'kh', 'ph', 'th', 'sh', 'ch'];
    const insertedBeforeSecond = seed.replace(
      /([bcdfghjklmnpqrstvwxyz])([bcdfghjklmnpqrstvwxyz]{2,})/g,
      (match, first, rest, offset) =>
        offset >= 1 && !ASPIRATED_DIGRAPHS.includes(first + rest[0])
          ? `${first}a${rest}`
          : match
    );
    addVariant(insertedBeforeSecond);

    const insertedAfterSecond = seed.replace(
      /([bcdfghjklmnpqrstvwxyz]{2})([bcdfghjklmnpqrstvwxyz]+)/g,
      (match, pair, rest, offset) =>
        offset >= 1 && !ASPIRATED_DIGRAPHS.includes(pair)
          ? `${pair}a${rest}`
          : match
    );
    addVariant(insertedAfterSecond);
  }

  return Array.from(variants);
};

/**
 * Format a Geocoding API entry as "City, State, Country", omitting duplicate state/city names.
 */
const formatLocationLabel = ({ name, state, country }) => {
  const parts = [name];
  if (state && state.toLowerCase() !== name.toLowerCase()) {
    parts.push(state);
  }
  if (country) {
    parts.push(country);
  }
  return parts.join(', ');
};

const dedupeAndMapGeoItems = (items, query = '') => {
  const seenLabels = new Set();
  const mapped = [];

  for (const item of items) {
    if (!item?.name) continue;

    const label = formatLocationLabel(item);
    const dedupeKey = label.toLowerCase();
    if (seenLabels.has(dedupeKey)) continue;

    seenLabels.add(dedupeKey);
    mapped.push({
      label,
      name: item.name,
      state: item.state ?? '',
      country: item.country ?? '',
      lat: item.lat,
      lon: item.lon,
      score: query ? computeNameSimilarity(query, item) : 1,
    });
  }

  return mapped;
};

const NOMINATIM_SETTLEMENT_TYPES = new Set([
  'city',
  'town',
  'village',
  'municipality',
  'suburb',
  'hamlet',
]);

const fetchNominatimSuggestions = async (query, signal) => {
  const response = await fetch(
    `${NOMINATIM_API_URL}?q=${encodeURIComponent(query)}&format=json&limit=5&addressdetails=1`,
    {
      signal,
      headers: { Accept: 'application/json' },
    }
  );

  if (!response.ok) {
    return [];
  }

  const items = await response.json();
  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item) => {
      const lat = Number.parseFloat(item?.lat);
      const lon = Number.parseFloat(item?.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        return null;
      }

      const address = item.address ?? {};
      const name =
        address.city ||
        address.town ||
        address.village ||
        address.municipality ||
        item.name ||
        String(item.display_name ?? '').split(',')[0]?.trim();

      if (!name) {
        return null;
      }

      const state = address.state || address.state_district || address.county || '';
      const country = address.country_code
        ? String(address.country_code).toUpperCase()
        : address.country || '';

      return {
        name,
        state,
        country,
        lat,
        lon,
        isSettlement: NOMINATIM_SETTLEMENT_TYPES.has(
          String(item.addresstype ?? item.type ?? '').toLowerCase()
        ),
      };
    })
    .filter(Boolean)
    .sort((a, b) => Number(b.isSettlement) - Number(a.isSettlement));
};

const fetchGeoDirect = async (query, limit, apiKey, signal) => {
  const response = await fetch(
    `${GEO_API_URL}?q=${encodeURIComponent(query)}&limit=${limit}&appid=${apiKey}`,
    { signal }
  );

  if (!response.ok) {
    throw new Error(`Geocoding API request failed (${response.status}).`);
  }

  const items = await response.json();
  return Array.isArray(items) ? items : [];
};

const buildSpellingProbes = (query) => {
  const q = query.trim().toLowerCase();
  const probes = new Set();

  if (q.length > 3) {
    probes.add(q.slice(0, 3));
  }

  for (let i = 0; i < Math.min(q.length - 1, 3); i += 1) {
    const swapped = q.slice(0, i) + q[i + 1] + q[i] + q.slice(i + 2);
    probes.add(swapped.slice(0, 5));
  }

  if (/^[gkjbdc][aeiou]/.test(q)) {
    probes.add(`${q[0]}h${q.slice(1, 4)}`);
  }

  if (q.startsWith('di')) {
    probes.add(`de${q.slice(2, 4)}`);
  }

  probes.delete(q);
  probes.delete(q.slice(0, 4));
  return Array.from(probes).filter((p) => p.length >= 3);
};

const buildLocationQueryParams = (cityOrLocation) => {
  const isCoords =
    typeof cityOrLocation === 'object' &&
    cityOrLocation !== null &&
    cityOrLocation.lat != null &&
    cityOrLocation.lon != null;
  const displayName = isCoords
    ? cityOrLocation.label || cityOrLocation.name || 'selected city'
    : String(cityOrLocation ?? '');

  const queryParams = isCoords
    ? `lat=${encodeURIComponent(cityOrLocation.lat)}&lon=${encodeURIComponent(cityOrLocation.lon)}`
    : `q=${encodeURIComponent(displayName)}`;

  return { queryParams, displayName };
};

/**
 * Fetch up to 5 deduplicated city suggestions from OpenWeatherMap Direct Geocoding API.
 * Expands Indian-English phonetic variants, falls back to prefix/Levenshtein probes,
 * and queries OpenStreetMap Nominatim when OpenWeatherMap returns no matches.
 */
export const getCitySuggestions = async (query, signal) => {
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
  const trimmed = query?.trim() ?? '';
  if (!trimmed) {
    return [];
  }

  const phoneticQueries = generatePhoneticQueries(trimmed);
  const similarityTargets = [trimmed, ...phoneticQueries];
  const minSimilarity = trimmed.length <= 5 ? 0.55 : 0.5;
  const collectedItems = [];

  try {
    if (apiKey) {
      const exactItems = await fetchGeoDirect(trimmed, 5, apiKey, signal);
      if (exactItems.length > 0) {
        return dedupeAndMapGeoItems(exactItems, similarityTargets);
      }

      if (phoneticQueries.length > 0) {
        const phoneticResults = await Promise.all(
          phoneticQueries.slice(0, 4).map((variant) =>
            fetchGeoDirect(variant, 5, apiKey, signal).catch(() => [])
          )
        );
        for (const items of phoneticResults) {
          collectedItems.push(...items);
        }
      }

      let ranked = dedupeAndMapGeoItems(collectedItems, similarityTargets)
        .filter((item) => item.score >= minSimilarity)
        .sort((a, b) => b.score - a.score);

      if (ranked.length > 0) {
        return ranked.slice(0, 5);
      }

      const prefix4 = trimmed.slice(0, 4);
      if (prefix4.length >= 3) {
        const prefixItems = await fetchGeoDirect(prefix4, 10, apiKey, signal);
        collectedItems.push(...prefixItems);
      }

      ranked = dedupeAndMapGeoItems(collectedItems, similarityTargets)
        .filter((item) => item.score >= minSimilarity)
        .sort((a, b) => b.score - a.score);

      if (ranked.length === 0) {
        const probes = buildSpellingProbes(trimmed).slice(0, 4);
        const probeResults = await Promise.all(
          probes.map((probe) =>
            fetchGeoDirect(probe, 10, apiKey, signal).catch(() => [])
          )
        );
        for (const items of probeResults) {
          collectedItems.push(...items);
        }
        ranked = dedupeAndMapGeoItems(collectedItems, similarityTargets)
          .filter((item) => item.score >= minSimilarity)
          .sort((a, b) => b.score - a.score);
      }

      if (ranked.length > 0) {
        return ranked.slice(0, 5);
      }
    }

    // Free OpenStreetMap Nominatim fallback (no API key needed) for smaller towns, villages, or phonetic typos
    const nominatimCandidates = Array.from(
      new Set([trimmed, ...phoneticQueries])
    ).slice(0, 4);

    for (const candidate of nominatimCandidates) {
      if (signal?.aborted) {
        break;
      }
      const nominatimItems = await fetchNominatimSuggestions(
        candidate,
        signal
      ).catch(() => []);
      if (nominatimItems.length > 0) {
        const mapped = dedupeAndMapGeoItems(nominatimItems, similarityTargets)
          .filter((item) => item.score >= 0.45)
          .sort((a, b) => b.score - a.score);
        if (mapped.length > 0) {
          return mapped.slice(0, 5);
        }
      }
    }

    return [];
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.error('Failed to fetch city suggestions:', error);
    }
    return [];
  }
};

/**
 * Fetch current weather metrics by city name string or { lat, lon, label } object.
 */
export const getWeatherInfo = async (cityOrLocation) => {
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
  const { queryParams, displayName } = buildLocationQueryParams(cityOrLocation);

  try {
    if (!apiKey) {
      throw new Error('Missing VITE_WEATHER_API_KEY environment variable.');
    }

    const response = await fetch(
      `${WEATHER_API_URL}?${queryParams}&appid=${apiKey}&units=metric`
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const message =
        response.status === 404
          ? `404 City Not Found: "${displayName}" could not be located. Please verify the city name.`
          : errorData.message || `Weather API request failed (${response.status}).`;

      const apiError = new Error(message);
      apiError.status = response.status;
      throw apiError;
    }

    const jsonResponse = await response.json();

    const fallbackName =
      typeof cityOrLocation === 'object' && cityOrLocation !== null
        ? cityOrLocation.name || ''
        : '';
    const fallbackCountry =
      typeof cityOrLocation === 'object' && cityOrLocation !== null
        ? cityOrLocation.country || ''
        : '';

    return {
      status: response.status,
      error: null,
      data: {
        city: jsonResponse.name || fallbackName,
        country: jsonResponse.sys?.country ?? fallbackCountry,
        sunrise: jsonResponse.sys?.sunrise,
        sunset: jsonResponse.sys?.sunset,
        timezone: jsonResponse.timezone ?? 0,
        temp: jsonResponse.main?.temp,
        tempMin: jsonResponse.main?.temp_min,
        tempMax: jsonResponse.main?.temp_max,
        humidity: jsonResponse.main?.humidity,
        feelsLike: jsonResponse.main?.feels_like,
        pressure: jsonResponse.main?.pressure,
        visibility: jsonResponse.visibility,
        weather: jsonResponse.weather?.[0]?.description ?? '',
        weatherMain: jsonResponse.weather?.[0]?.main ?? '',
        windSpeed: jsonResponse.wind?.speed,
        windDeg: jsonResponse.wind?.deg,
        clouds: jsonResponse.clouds?.all,
        lat: jsonResponse.coord?.lat,
        lon: jsonResponse.coord?.lon,
      },
    };
  } catch (error) {
    console.error('Failed to fetch weather information:', error);
    return {
      status: error.status ?? 0,
      error:
        error.message ||
        'Network error while fetching weather data. Please try again.',
      data: null,
    };
  }
};

/**
 * Fetch the next 4 upcoming 3-hour forecast slots from OpenWeatherMap 5-day/3-hour API.
 */
export const getForecastInfo = async (cityOrLocation) => {
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
  if (!apiKey) {
    return [];
  }

  const { queryParams } = buildLocationQueryParams(cityOrLocation);

  try {
    const response = await fetch(
      `${FORECAST_API_URL}?${queryParams}&units=metric&appid=${apiKey}`
    );

    if (!response.ok) {
      return [];
    }

    const jsonResponse = await response.json();
    const list = Array.isArray(jsonResponse.list) ? jsonResponse.list : [];
    const timezone = jsonResponse.city?.timezone ?? 0;

    return list.slice(0, 4).map((slot) => ({
      dt: slot.dt,
      timeLabel: formatCityTime(slot.dt, timezone, { includeMinutes: false }),
      temp: slot.main?.temp,
      weather: slot.weather?.[0]?.description ?? '',
      weatherMain: slot.weather?.[0]?.main ?? '',
    }));
  } catch (error) {
    console.error('Failed to fetch forecast information:', error);
    return [];
  }
};

/**
 * Fetch current pollutant concentrations for a coordinate pair from the
 * OpenWeatherMap Air Pollution API. The dashboard derives the 0–500 US AQI
 * from `pm2_5` via calculateAQI(); `owmAqi` is the API's own 1–5 index.
 */
export const getAirQualityInfo = async (lat, lon) => {
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
  const hasCoords =
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    typeof lon === 'number' &&
    Number.isFinite(lon);

  if (!apiKey || !hasCoords) {
    return {
      status: 0,
      error: 'Air quality data is unavailable for this location.',
      data: null,
    };
  }

  try {
    const response = await fetch(
      `${AIR_POLLUTION_API_URL}?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&appid=${apiKey}`
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      return {
        status: response.status,
        error:
          errorData.message ||
          `Air pollution API request failed (${response.status}).`,
        data: null,
      };
    }

    const jsonResponse = await response.json();
    const entry = Array.isArray(jsonResponse.list)
      ? jsonResponse.list[0]
      : null;

    if (!entry) {
      return {
        status: response.status,
        error: 'No air quality data returned for this location.',
        data: null,
      };
    }

    const components = entry.components ?? {};

    return {
      status: response.status,
      error: null,
      data: {
        owmAqi: entry.main?.aqi,
        pm2_5: components.pm2_5,
        pm10: components.pm10,
        o3: components.o3,
        no2: components.no2,
        so2: components.so2,
        co: components.co,
        dt: entry.dt,
      },
    };
  } catch (error) {
    console.error('Failed to fetch air quality information:', error);
    return {
      status: 0,
      error:
        error.message ||
        'Network error while fetching air quality data. Please try again.',
      data: null,
    };
  }
};
