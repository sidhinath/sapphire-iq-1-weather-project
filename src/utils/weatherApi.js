const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

/**
 * Fetch current weather metrics for a city using the OpenWeatherMap REST API.
 * Returns { data, error, status } so callers can render contextual UI alerts.
 */
export const getWeatherInfo = async (cityName) => {
  const apiKey = import.meta.env.VITE_WEATHER_API_KEY;

  try {
    if (!apiKey) {
      throw new Error('Missing VITE_WEATHER_API_KEY environment variable.');
    }

    const response = await fetch(
      `${API_URL}?q=${encodeURIComponent(cityName)}&appid=${apiKey}&units=metric`
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const message =
        response.status === 404
          ? `404 City Not Found: "${cityName}" could not be located. Please verify the city name.`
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
