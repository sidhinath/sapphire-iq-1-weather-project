const WEATHER_API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const GEO_API_URL = 'https://api.openweathermap.org/geo/1.0/direct';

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

/**
 * Fetch up to 5 deduplicated city suggestions from OpenWeatherMap Direct Geocoding API.
 */
export const getCitySuggestions = async (query, signal) => {
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY;
  if (!apiKey || !query?.trim()) {
    return [];
  }

  try {
    const response = await fetch(
      `${GEO_API_URL}?q=${encodeURIComponent(query.trim())}&limit=5&appid=${apiKey}`,
      { signal }
    );

    if (!response.ok) {
      throw new Error(`Geocoding API request failed (${response.status}).`);
    }

    const items = await response.json();
    if (!Array.isArray(items)) {
      return [];
    }

    const seenLabels = new Set();
    const suggestions = [];

    for (const item of items) {
      if (!item?.name) {
        continue;
      }
      const label = formatLocationLabel(item);
      const dedupeKey = label.toLowerCase();
      if (seenLabels.has(dedupeKey)) {
        continue;
      }
      seenLabels.add(dedupeKey);
      suggestions.push({
        label,
        name: item.name,
        state: item.state ?? '',
        country: item.country ?? '',
        lat: item.lat,
        lon: item.lon,
      });
    }

    return suggestions;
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
