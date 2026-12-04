const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const GEO_API_URL = 'https://api.openweathermap.org/geo/1.0/direct';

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

const computeNameSimilarity = (query, item) => {
  const q = query.trim().toLowerCase();
  const candidateNames = [item.name, item.local_names?.en].filter(Boolean);
  let best = 0;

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

  return best;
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

  // Adjacent swaps in the first 4 chars handle transpositions like "nioda" -> "noida"
  for (let i = 0; i < Math.min(q.length - 1, 3); i += 1) {
    const swapped = q.slice(0, i) + q[i + 1] + q[i] + q.slice(i + 2);
    probes.add(swapped.slice(0, 5));
  }

  // Common aspirated prefix repairs (e.g., "gaziabad" -> "ghazi")
  if (/^[gkjbdc][aeiou]/.test(q)) {
    probes.add(`${q[0]}h${q.slice(1, 4)}`);
  }

  // Common phonetic vowel/consonant normalizations (e.g., "dilli" -> "delhi")
  if (q.startsWith('di')) {
    probes.add(`de${q.slice(2, 4)}`);
  }

  probes.delete(q);
  probes.delete(q.slice(0, 4));
  return Array.from(probes).filter((p) => p.length >= 3);
};

/**
 * Fetch up to 5 deduplicated city suggestions from OpenWeatherMap Direct Geocoding API.
 * Falls back to prefix (3-4 chars) + fuzzy Levenshtein ranking when exact lookup returns 0 results.
 */
export const getCitySuggestions = async (query, signal) => {
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
  const trimmed = query?.trim() ?? '';
  if (!apiKey || !trimmed) {
    return [];
  }

  try {
    const exactItems = await fetchGeoDirect(trimmed, 5, apiKey, signal);
    if (exactItems.length > 0) {
      return dedupeAndMapGeoItems(exactItems, trimmed);
    }

    // Fallback 1: retry with the first 4 characters of the query
    const prefix4 = trimmed.slice(0, 4);
    const collectedItems = [];

    if (prefix4.length >= 3) {
      const prefixItems = await fetchGeoDirect(prefix4, 10, apiKey, signal);
      collectedItems.push(...prefixItems);
    }

    const minSimilarity = trimmed.length <= 5 ? 0.55 : 0.5;
    let ranked = dedupeAndMapGeoItems(collectedItems, trimmed)
      .filter((item) => item.score >= minSimilarity)
      .sort((a, b) => b.score - a.score);

    // Fallback 2: if 4-char prefix had no close fuzzy match, probe 3-char & typo repairs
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
      ranked = dedupeAndMapGeoItems(collectedItems, trimmed)
        .filter((item) => item.score >= minSimilarity)
        .sort((a, b) => b.score - a.score);
    }

    return ranked.slice(0, 5);
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.error('Failed to fetch city suggestions:', error);
    }
    return [];
  }
};

/**
 * Fetch current weather metrics by city name string or { lat, lon, label } object.
 * Returns { data, error, status } so callers can render contextual UI alerts.
 */
export const getWeatherInfo = async (cityOrLocation) => {
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
  const isCoords =
    typeof cityOrLocation === 'object' &&
    cityOrLocation !== null &&
    cityOrLocation.lat != null &&
    cityOrLocation.lon != null;
  const displayName = isCoords
    ? cityOrLocation.label || cityOrLocation.name || 'selected city'
    : String(cityOrLocation ?? '');

  try {
    if (!apiKey) {
      throw new Error('Missing VITE_WEATHER_API_KEY environment variable.');
    }

    const queryParams = isCoords
      ? `lat=${encodeURIComponent(cityOrLocation.lat)}&lon=${encodeURIComponent(cityOrLocation.lon)}`
      : `q=${encodeURIComponent(displayName)}`;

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

    return {
      status: response.status,
      error: null,
      data: {
        city: jsonResponse.name,
        country: jsonResponse.sys?.country ?? '',
        temp: jsonResponse.main?.temp,
        tempMin: jsonResponse.main?.temp_min,
        tempMax: jsonResponse.main?.temp_max,
        humidity: jsonResponse.main?.humidity,
        feelsLike: jsonResponse.main?.feels_like,
        weather: jsonResponse.weather?.[0]?.description ?? '',
        weatherMain: jsonResponse.weather?.[0]?.main ?? '',
        windSpeed: jsonResponse.wind?.speed,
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
