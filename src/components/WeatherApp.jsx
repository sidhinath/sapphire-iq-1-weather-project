import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import AirRoundedIcon from '@mui/icons-material/AirRounded';
import CompareArrowsRoundedIcon from '@mui/icons-material/CompareArrowsRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined';
import '../App.css';
import CompanionPanel from './CompanionPanel';
import InfoBox from './InfoBox';
import SearchBox from './SearchBox';
import { getHeroTempStyle, getWeatherTheme } from '../utils/weatherTheme';
import {
  AQI_GRADIENT,
  AQI_MAX,
  getAQICategory,
  resolveAQIScore,
} from '../utils/airQuality';
import {
  formatTemp,
  getAirQualityInfo,
  getForecastInfo,
  getWeatherInfo,
} from '../utils/weatherApi';

const DEFAULT_CITY = 'New Delhi';

const createEmptyCompareSlot = () => ({
  weather: null,
  airQuality: null,
  isAirQualityLoading: false,
  error: null,
  correctionNote: '',
});

const computeComparisonWinners = (slotA, slotB) => {
  const weatherA = slotA?.weather;
  const weatherB = slotB?.weather;

  if (!weatherA || !weatherB) {
    return { warmer: null, cleanerAir: null, breezier: null };
  }

  let warmer = null;
  if (
    typeof weatherA.temp === 'number' &&
    Number.isFinite(weatherA.temp) &&
    typeof weatherB.temp === 'number' &&
    Number.isFinite(weatherB.temp) &&
    Math.abs(weatherA.temp - weatherB.temp) >= 0.1
  ) {
    warmer = weatherA.temp > weatherB.temp ? 'A' : 'B';
  }

  let cleanerAir = null;
  const aqiA = resolveAQIScore(slotA?.airQuality);
  const aqiB = resolveAQIScore(slotB?.airQuality);
  if (aqiA !== null && aqiB !== null && aqiA !== aqiB) {
    cleanerAir = aqiA < aqiB ? 'A' : 'B';
  }

  let breezier = null;
  if (
    typeof weatherA.windSpeed === 'number' &&
    Number.isFinite(weatherA.windSpeed) &&
    typeof weatherB.windSpeed === 'number' &&
    Number.isFinite(weatherB.windSpeed) &&
    Math.abs(weatherA.windSpeed - weatherB.windSpeed) >= 0.5
  ) {
    breezier = weatherA.windSpeed > weatherB.windSpeed ? 'A' : 'B';
  }

  return { warmer, cleanerAir, breezier };
};

function CompareCityCard({ slotKey, slot, unit, winners }) {
  const weatherInfo = slot?.weather;

  if (!weatherInfo) {
    return (
      <Paper elevation={0} className="compare-city-card compare-city-card--empty">
        <Stack spacing={1.75} sx={{ alignItems: 'center', textAlign: 'center', py: 4 }}>
          <Box className="compare-slot-tag">City {slotKey}</Box>
          <Box className="compare-empty-icon-wrap">
            <CompareArrowsRoundedIcon sx={{ fontSize: 28, color: '#D8B4FE' }} />
          </Box>
          <Typography
            variant="h6"
            component="h3"
            sx={{ fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.01em' }}
          >
            Select City {slotKey}
          </Typography>
          <Typography
            variant="body2"
            sx={{ color: 'rgba(233, 213, 255, 0.72)', maxWidth: 300, lineHeight: 1.5 }}
          >
            Search by city name, voice, or your current location above to compare
            live weather and 0–500 AQI side-by-side.
          </Typography>
        </Stack>
      </Paper>
    );
  }

  const {
    city,
    country,
    temp,
    feelsLike,
    humidity,
    windSpeed,
    weather,
    weatherMain,
  } = weatherInfo;

  const locationLabel = country ? `${city}, ${country}` : city;
  const heroTempStyle = getHeroTempStyle(temp);
  const visuals = getWeatherTheme({ temp, weather, weatherMain });

  const aqi = resolveAQIScore(slot.airQuality);
  const aqiCategory = getAQICategory(aqi);
  const hasAqi = aqi !== null && aqiCategory !== null;
  const aqiPosition = hasAqi
    ? Math.min(100, Math.max(0, (aqi / AQI_MAX) * 100))
    : 0;

  const isWarmer = winners.warmer === slotKey;
  const isCleanerAir = winners.cleanerAir === slotKey;
  const isBreezier = winners.breezier === slotKey;

  const winnerBadges = [];
  if (isCleanerAir) {
    winnerBadges.push({ label: 'Cleaner Air', variant: 'aqi' });
  }
  if (isWarmer) {
    winnerBadges.push({ label: 'Warmer', variant: 'warm' });
  }
  if (isBreezier) {
    winnerBadges.push({ label: 'Breezier', variant: 'wind' });
  }

  return (
    <Paper
      elevation={0}
      className="compare-city-card"
      sx={{
        '--aqi-color': aqiCategory?.color ?? '#A78BFA',
        '--aqi-glow': aqiCategory?.glow ?? 'rgba(167, 139, 250, 0.32)',
      }}
    >
      <Stack spacing={2.5} sx={{ position: 'relative', zIndex: 1, flexGrow: 1 }}>
        {/* Card Header: City Badge + Winner Badges */}
        <Box className="compare-card-top">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, flexWrap: 'wrap' }}>
            <Box className="compare-slot-tag">City {slotKey}</Box>
            <Box className="compare-location-pill">
              <LocationOnOutlinedIcon
                sx={{
                  fontSize: 16,
                  color: visuals.isFreezing ? '#BAE6FD' : '#C4B5FD',
                  flexShrink: 0,
                }}
              />
              <Typography
                variant="subtitle2"
                component="h2"
                noWrap
                sx={{ fontWeight: 700, fontSize: '0.9rem', color: '#FFFFFF' }}
              >
                {locationLabel}
              </Typography>
            </Box>
          </Box>

          {winnerBadges.length > 0 && (
            <Box className="compare-winner-badges">
              {winnerBadges.map((badge) => (
                <Box
                  key={badge.label}
                  component="span"
                  className={`compare-winner-badge compare-winner-badge--${badge.variant}`}
                >
                  <Box component="span" className="compare-winner-dot" />
                  {badge.label}
                </Box>
              ))}
            </Box>
          )}
        </Box>

        {/* Hero Row: Temperature + Weather Icon & Condition */}
        <Box className="compare-hero-row">
          <Stack spacing={1} sx={{ minWidth: 0, alignItems: 'flex-start' }}>
            <Typography
              component="div"
              sx={{
                fontSize: { xs: '2.65rem', sm: '3.1rem' },
                fontWeight: 800,
                lineHeight: 1.02,
                letterSpacing: '-0.03em',
                background: heroTempStyle.background,
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                color: 'transparent',
                filter: heroTempStyle.filter,
              }}
            >
              {formatTemp(temp, unit)}
            </Typography>
            <Box className="compare-feels-like-pill">
              <Typography
                variant="body2"
                sx={{ fontSize: '0.82rem', fontWeight: 500, color: '#E9D5FF' }}
              >
                Feels like {formatTemp(feelsLike, unit)}
              </Typography>
            </Box>
          </Stack>

          <Stack spacing={0.75} sx={{ alignItems: 'center', textAlign: 'center', flexShrink: 0 }}>
            <Box
              sx={{
                width: { xs: 76, sm: 86 },
                height: { xs: 76, sm: 86 },
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: visuals.auraBackground,
                border: visuals.auraBorder,
                boxShadow: visuals.auraShadow,
              }}
            >
              {visuals.icon}
            </Box>
            {weather && (
              <Typography
                variant="body2"
                sx={{
                  color: visuals.isFreezing ? 'rgba(224, 242, 254, 0.94)' : '#E9D5FF',
                  textTransform: 'capitalize',
                  fontWeight: 600,
                  fontSize: '0.88rem',
                  maxWidth: 130,
                }}
              >
                {weather}
              </Typography>
            )}
          </Stack>
        </Box>

        {/* Humidity & Wind Speed Side-by-Side Tiles */}
        <Box className="compare-metrics-grid">
          <Box className="bento-metric-tile">
            <Stack direction="row" spacing={1.1} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(34, 211, 238, 0.16)',
                  border: '1px solid rgba(34, 211, 238, 0.32)',
                  flexShrink: 0,
                }}
              >
                <WaterDropOutlinedIcon sx={{ fontSize: 18, color: '#22D3EE' }} />
              </Box>
              <Typography
                variant="body2"
                className="bento-metric-label"
                sx={{
                  color: '#E9D5FF',
                  fontWeight: 500,
                  fontSize: { xs: '13px', sm: '0.86rem' },
                  whiteSpace: 'nowrap',
                }}
              >
                Humidity
              </Typography>
            </Stack>
            <Typography
              variant="h6"
              component="p"
              sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: '1.35rem', lineHeight: 1.2, m: 0 }}
            >
              {typeof humidity === 'number' && !Number.isNaN(humidity)
                ? `${humidity}%`
                : '--'}
            </Typography>
          </Box>

          <Box className="bento-metric-tile">
            <Stack direction="row" spacing={1.1} sx={{ alignItems: 'center' }}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'rgba(168, 85, 247, 0.18)',
                  border: '1px solid rgba(168, 85, 247, 0.34)',
                  flexShrink: 0,
                }}
              >
                <AirRoundedIcon sx={{ fontSize: 18, color: '#C084FC' }} />
              </Box>
              <Typography
                variant="body2"
                className="bento-metric-label"
                sx={{
                  color: '#E9D5FF',
                  fontWeight: 500,
                  fontSize: { xs: '13px', sm: '0.86rem' },
                  whiteSpace: 'nowrap',
                }}
              >
                Wind Speed
              </Typography>
            </Stack>
            <Typography
              variant="h6"
              component="p"
              sx={{ color: '#FFFFFF', fontWeight: 700, fontSize: '1.35rem', lineHeight: 1.2, m: 0 }}
            >
              {typeof windSpeed === 'number' && !Number.isNaN(windSpeed)
                ? `${windSpeed} m/s`
                : '--'}
            </Typography>
          </Box>
        </Box>

        {/* 0–500 AQI Panel */}
        <Box className="compare-aqi-panel">
          <Stack
            direction="row"
            sx={{
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
              <AirRoundedIcon sx={{ fontSize: 18, color: '#7DD3FC' }} />
              <Typography
                variant="subtitle2"
                component="h3"
                sx={{ fontWeight: 700, color: '#FFFFFF', fontSize: '0.92rem' }}
              >
                Air Quality (0–500 AQI)
              </Typography>
            </Stack>

            {hasAqi ? (
              <Box
                className="aqi-badge"
                sx={{
                  '--aqi-color': aqiCategory.color,
                  '--aqi-background': aqiCategory.background,
                  '--aqi-border': aqiCategory.border,
                  '--aqi-glow': aqiCategory.glow,
                }}
              >
                <Box component="span" className="aqi-badge-dot" />
                {aqiCategory.label}
              </Box>
            ) : slot.isAirQualityLoading ? (
              <CircularProgress size={16} sx={{ color: '#7DD3FC' }} />
            ) : null}
          </Stack>

          {slot.isAirQualityLoading || hasAqi ? (
            <>
              <Stack
                direction="row"
                sx={{ alignItems: 'baseline', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}
              >
                <Stack direction="row" sx={{ alignItems: 'baseline', gap: 1 }}>
                  <Typography component="p" className="compare-aqi-value">
                    {slot.isAirQualityLoading ? '--' : aqi}
                  </Typography>
                  <Typography component="span" className="compare-aqi-unit">
                    US AQI
                  </Typography>
                </Stack>
                <Typography component="span" className="compare-aqi-pm">
                  PM2.5:{' '}
                  {typeof slot.airQuality?.pm2_5 === 'number' &&
                  Number.isFinite(slot.airQuality.pm2_5)
                    ? `${slot.airQuality.pm2_5.toFixed(1)} µg/m³`
                    : '--'}
                </Typography>
              </Stack>

              <Box
                className="aqi-scale"
                role="progressbar"
                aria-label={`City ${slotKey} air quality index`}
                aria-valuemin={0}
                aria-valuemax={AQI_MAX}
                aria-valuenow={hasAqi ? aqi : undefined}
                aria-valuetext={hasAqi ? `${aqi}, ${aqiCategory.label}` : undefined}
              >
                <Box className="aqi-scale-track-wrap">
                  <Box className="aqi-scale-track">
                    <Box
                      className="aqi-scale-gradient"
                      sx={{
                        backgroundImage: AQI_GRADIENT,
                        opacity: hasAqi ? 1 : 0.32,
                      }}
                    />
                    {hasAqi && (
                      <Box
                        className="aqi-scale-unreached"
                        sx={{ left: `${aqiPosition}%` }}
                      />
                    )}
                  </Box>
                  {hasAqi && (
                    <Box
                      className="aqi-scale-thumb"
                      sx={{
                        left: `${aqiPosition}%`,
                        '--aqi-color': aqiCategory.color,
                        '--aqi-glow': aqiCategory.glow,
                      }}
                    />
                  )}
                </Box>
                <Stack direction="row" sx={{ justifyContent: 'space-between', mt: 0.75 }}>
                  <Typography component="span" className="aqi-scale-label">
                    0
                  </Typography>
                  <Typography component="span" className="aqi-scale-label">
                    {AQI_MAX}
                  </Typography>
                </Stack>
              </Box>
            </>
          ) : (
            <Typography
              variant="body2"
              sx={{ color: 'rgba(233, 213, 255, 0.72)', fontSize: '0.85rem' }}
            >
              Air quality data is unavailable for this location.
            </Typography>
          )}
        </Box>
      </Stack>
    </Paper>
  );
}

function WeatherApp() {
  const [weatherInfo, setWeatherInfo] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [airQualityState, setAirQualityState] = useState({
    lat: null,
    lon: null,
    data: null,
  });
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [correctionNote, setCorrectionNote] = useState('');
  const [isFahrenheit, setIsFahrenheit] = useState(false);
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [compareSlots, setCompareSlots] = useState({
    A: createEmptyCompareSlot(),
    B: createEmptyCompareSlot(),
  });
  const compareRequestIdRef = useRef({ A: 0, B: 0 });

  const unit = isFahrenheit ? 'F' : 'C';

  const updateInfo = useCallback((newInfo, meta = {}) => {
    setWeatherInfo(newInfo);
    if (Array.isArray(meta?.forecast)) {
      setForecast(meta.forecast);
    }
    setLastUpdated(new Date());
    setApiError(null);
    if (meta?.correctedFrom) {
      const displayCity = newInfo.country
        ? `${newInfo.city}, ${newInfo.country}`
        : newInfo.city;
      setCorrectionNote(
        `Showing weather for ${displayCity} (matched from "${meta.correctedFrom}")`
      );
    } else {
      setCorrectionNote('');
    }
  }, []);

  const handleSearchError = useCallback((errorObj) => {
    setApiError(errorObj);
    if (errorObj) {
      setCorrectionNote('');
    }
  }, []);

  const handleCompareSearch = useCallback((slotKey, newInfo, meta = {}) => {
    compareRequestIdRef.current[slotKey] += 1;
    const requestId = compareRequestIdRef.current[slotKey];
    const hasCoords =
      Number.isFinite(newInfo?.lat) && Number.isFinite(newInfo?.lon);

    setCompareSlots((previous) => ({
      ...previous,
      [slotKey]: {
        weather: newInfo,
        airQuality: null,
        isAirQualityLoading: hasCoords,
        error: null,
        correctionNote: meta?.correctedFrom
          ? `Showing weather for ${
              newInfo.country ? `${newInfo.city}, ${newInfo.country}` : newInfo.city
            } (matched from "${meta.correctedFrom}")`
          : '',
      },
    }));

    if (hasCoords) {
      getAirQualityInfo(newInfo.lat, newInfo.lon).then((result) => {
        if (compareRequestIdRef.current[slotKey] !== requestId) {
          return;
        }
        setCompareSlots((previous) => ({
          ...previous,
          [slotKey]: {
            ...previous[slotKey],
            airQuality: result.data ?? null,
            isAirQualityLoading: false,
          },
        }));
      });
    }
  }, []);

  const handleCompareError = useCallback((slotKey, errorObj) => {
    setCompareSlots((previous) => ({
      ...previous,
      [slotKey]: {
        ...previous[slotKey],
        error: errorObj,
        ...(errorObj ? { correctionNote: '' } : {}),
      },
    }));
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadDefaultCity = async () => {
      const result = await getWeatherInfo(DEFAULT_CITY);
      if (!isMounted) {
        return;
      }

      if (result.data) {
        const defaultForecast =
          Array.isArray(result.data.forecast) && result.data.forecast.length > 0
            ? result.data.forecast
            : await getForecastInfo({
                name: result.data.city,
                country: result.data.country,
                lat: result.data.lat,
                lon: result.data.lon,
              });
        if (!isMounted) {
          return;
        }
        updateInfo(result.data, { forecast: defaultForecast });
      } else {
        setApiError({
          status: result.status,
          message:
            result.error ||
            `Unable to load default weather for ${DEFAULT_CITY}.`,
          city: DEFAULT_CITY,
        });
      }
      setIsInitialLoading(false);
    };

    loadDefaultCity();

    return () => {
      isMounted = false;
    };
  }, [updateInfo]);

  useEffect(() => {
    const lat = weatherInfo?.lat;
    const lon = weatherInfo?.lon;

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return undefined;
    }

    let isCurrent = true;

    getAirQualityInfo(lat, lon).then((result) => {
      if (!isCurrent) {
        return;
      }
      setAirQualityState({
        lat,
        lon,
        data: result.data ?? null,
      });
    });

    return () => {
      isCurrent = false;
    };
  }, [weatherInfo?.lat, weatherInfo?.lon]);

  const hasAirQualityCoords =
    Number.isFinite(weatherInfo?.lat) && Number.isFinite(weatherInfo?.lon);
  const isAirQualityCurrent =
    hasAirQualityCoords &&
    airQualityState.lat === weatherInfo.lat &&
    airQualityState.lon === weatherInfo.lon;
  const isAirQualityLoading = hasAirQualityCoords && !isAirQualityCurrent;
  const airQuality = isAirQualityCurrent ? airQualityState.data : null;

  const handleToggleCompareMode = () => {
    if (!isCompareMode && !compareSlots.A.weather && weatherInfo) {
      if (isAirQualityCurrent) {
        setCompareSlots((previous) => ({
          ...previous,
          A: {
            weather: weatherInfo,
            airQuality,
            isAirQualityLoading: false,
            error: null,
            correctionNote: '',
          },
        }));
      } else {
        handleCompareSearch('A', weatherInfo);
      }
    }
    setIsCompareMode((previous) => !previous);
  };

  const formattedTimestamp = lastUpdated
    ? lastUpdated.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '';

  const comparisonWinners = computeComparisonWinners(
    compareSlots.A,
    compareSlots.B
  );

  return (
    <Stack
      spacing={3}
      sx={{
        width: '100%',
        maxWidth: '1120px',
        margin: '0 auto',
        padding: { xs: '16px', sm: '24px' },
        alignItems: 'center',
      }}
    >
      {/* Top Header Row */}
      <Box
        component="header"
        className="weather-header"
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          gap: 2,
        }}
      >
        <Box
          className="weather-header-brand"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            minWidth: 0,
          }}
        >
          <Box
            className="weather-header-logo-wrap"
            sx={{
              width: 52,
              height: 52,
              borderRadius: '14px',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 20px rgba(139, 92, 246, 0.35)',
              flexShrink: 0,
            }}
          >
            <img
              src="/logo.png"
              alt="Weather Forecast Logo"
              className="weather-header-logo"
            />
          </Box>
          <Box className="weather-header-title-group">
            <Typography
              variant="h3"
              component="h1"
              className="weather-gradient-title"
              sx={{
                fontSize: { xs: '1.65rem', sm: '2.15rem' },
                fontWeight: 800,
                letterSpacing: '-0.5px',
                background:
                  'linear-gradient(90deg, #FFFFFF 0%, #E9D5FF 70%, #C084FC 100%)',
                WebkitBackgroundClip: 'text',
                backgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                color: 'transparent',
                filter: 'drop-shadow(0 2px 14px rgba(192, 132, 252, 0.35))',
              }}
            >
              Weather Forecast
            </Typography>
            <Typography
              variant="body1"
              className="weather-tagline"
              sx={{
                mt: 0.5,
                color: '#C4B5FD',
                fontSize: { xs: '0.85rem', sm: '0.95rem' },
                fontWeight: 500,
                lineHeight: 1.45,
              }}
            >
              Real-Time Global Climate &amp; Forecast
            </Typography>
          </Box>
        </Box>

        <Box className="weather-header-controls">
          <Button
            type="button"
            disableElevation
            onClick={handleToggleCompareMode}
            aria-pressed={isCompareMode}
            startIcon={<CompareArrowsRoundedIcon sx={{ fontSize: 18 }} />}
            className={`compare-toggle-button${isCompareMode ? ' is-active' : ''}`}
          >
            Compare Cities
          </Button>

          <Box className="unit-toggle-pill">
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                fontSize: '0.85rem',
                lineHeight: 1,
                color: !isFahrenheit ? '#ffffff' : 'rgba(255, 255, 255, 0.55)',
              }}
            >
              °C
            </Typography>
            <Switch
              size="small"
              checked={isFahrenheit}
              onChange={(event) => setIsFahrenheit(event.target.checked)}
              slotProps={{
                input: {
                  'aria-label':
                    'Toggle temperature unit between Celsius and Fahrenheit',
                },
              }}
              sx={{
                m: 0,
                '& .MuiSwitch-switchBase': {
                  color: '#e9d5ff',
                  '&.Mui-checked': {
                    color: '#38BDF8',
                    '& + .MuiSwitch-track': {
                      backgroundColor: 'rgba(56, 189, 248, 0.45)',
                      opacity: 1,
                    },
                  },
                },
                '& .MuiSwitch-track': {
                  backgroundColor: 'rgba(168, 85, 247, 0.55)',
                  opacity: 1,
                },
              }}
            />
            <Typography
              variant="body2"
              sx={{
                fontWeight: 700,
                fontSize: '0.85rem',
                lineHeight: 1,
                color: isFahrenheit ? '#38BDF8' : 'rgba(255, 255, 255, 0.55)',
              }}
            >
              °F
            </Typography>
          </Box>
        </Box>
      </Box>

      {isCompareMode ? (
        <Box className="compare-view-container">
          <Box className="compare-grid">
            {(['A', 'B']).map((slotKey) => {
              const slot = compareSlots[slotKey];
              return (
                <Stack key={slotKey} spacing={2} className="compare-column">
                  <SearchBox
                    compact
                    placeholder={`Search City ${slotKey}...`}
                    buttonLabel="Search"
                    onSearch={(data, meta) =>
                      handleCompareSearch(slotKey, data, meta)
                    }
                    onError={(errorObj) =>
                      handleCompareError(slotKey, errorObj)
                    }
                  />

                  {slot.correctionNote && (
                    <Alert
                      severity="info"
                      onClose={() =>
                        setCompareSlots((previous) => ({
                          ...previous,
                          [slotKey]: { ...previous[slotKey], correctionNote: '' },
                        }))
                      }
                      sx={{
                        width: '100%',
                        borderRadius: '16px',
                        backgroundColor: 'rgba(56, 189, 248, 0.12)',
                        backdropFilter: 'blur(16px)',
                        WebkitBackdropFilter: 'blur(16px)',
                        border: '1px solid rgba(56, 189, 248, 0.35)',
                        color: '#E0F2FE',
                        '& .MuiAlert-icon': { color: '#38BDF8' },
                        '& .MuiAlert-action .MuiIconButton-root': {
                          color: 'rgba(224, 242, 254, 0.8)',
                        },
                      }}
                    >
                      {slot.correctionNote}
                    </Alert>
                  )}

                  {slot.error && (
                    <Alert
                      severity={slot.error.status === 404 ? 'warning' : 'error'}
                      onClose={() => handleCompareError(slotKey, null)}
                      sx={{
                        width: '100%',
                        borderRadius: '16px',
                        backgroundColor:
                          slot.error.status === 404
                            ? 'rgba(251, 146, 60, 0.14)'
                            : 'rgba(248, 113, 113, 0.14)',
                        backdropFilter: 'blur(16px)',
                        WebkitBackdropFilter: 'blur(16px)',
                        border:
                          slot.error.status === 404
                            ? '1px solid rgba(251, 146, 60, 0.45)'
                            : '1px solid rgba(248, 113, 113, 0.45)',
                        color: '#ffffff',
                        '& .MuiAlert-icon': {
                          color:
                            slot.error.status === 404 ? '#FDBA74' : '#FCA5A5',
                        },
                        '& .MuiAlert-action .MuiIconButton-root': {
                          color: 'rgba(255, 255, 255, 0.8)',
                        },
                      }}
                    >
                      {slot.error.message}
                    </Alert>
                  )}

                  <CompareCityCard
                    slotKey={slotKey}
                    slot={slot}
                    unit={unit}
                    winners={comparisonWinners}
                  />
                </Stack>
              );
            })}
          </Box>
        </Box>
      ) : (
        <>
          {/* Search Bar */}
          <Box sx={{ width: '100%', maxWidth: '100%' }}>
            <SearchBox updateInfo={updateInfo} onError={handleSearchError} />
          </Box>

          {correctionNote && (
            <Alert
              severity="info"
              onClose={() => setCorrectionNote('')}
              sx={{
                width: '100%',
                borderRadius: '16px',
                backgroundColor: 'rgba(56, 189, 248, 0.12)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                color: '#E0F2FE',
                '& .MuiAlert-icon': {
                  color: '#38BDF8',
                },
                '& .MuiAlert-action .MuiIconButton-root': {
                  color: 'rgba(224, 242, 254, 0.8)',
                },
              }}
            >
              {correctionNote}
            </Alert>
          )}

          {apiError && (
            <Alert
              severity={apiError.status === 404 ? 'warning' : 'error'}
              onClose={() => setApiError(null)}
              sx={{
                width: '100%',
                borderRadius: '16px',
                backgroundColor:
                  apiError.status === 404
                    ? 'rgba(251, 146, 60, 0.14)'
                    : 'rgba(248, 113, 113, 0.14)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border:
                  apiError.status === 404
                    ? '1px solid rgba(251, 146, 60, 0.45)'
                    : '1px solid rgba(248, 113, 113, 0.45)',
                color: '#ffffff',
                '& .MuiAlert-icon': {
                  color: apiError.status === 404 ? '#FDBA74' : '#FCA5A5',
                },
                '& .MuiAlert-action .MuiIconButton-root': {
                  color: 'rgba(255, 255, 255, 0.8)',
                },
              }}
            >
              {apiError.message}
            </Alert>
          )}

          {/* 2-Column Bento Dashboard Grid */}
          {isInitialLoading && !weatherInfo ? (
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', py: 6 }}>
              <CircularProgress size={22} sx={{ color: '#d8b4fe' }} />
              <Typography
                variant="body2"
                sx={{ color: 'rgba(255, 255, 255, 0.78)' }}
              >
                Loading weather for {DEFAULT_CITY}...
              </Typography>
            </Stack>
          ) : (
            weatherInfo && (
              <Box
                className="bento-dashboard-grid"
                sx={{
                  width: '100%',
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', md: '1.15fr 1fr' },
                  alignItems: 'stretch',
                  gap: '24px',
                }}
              >
                <InfoBox
                  weatherInfo={weatherInfo}
                  unit={unit}
                  airQuality={airQuality}
                />
                <CompanionPanel
                  weatherInfo={weatherInfo}
                  forecast={forecast}
                  unit={unit}
                  airQuality={airQuality}
                  isAirQualityLoading={isAirQualityLoading}
                />
              </Box>
            )
          )}

          {lastUpdated && (
            <Box
              className="last-updated-row"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                color: '#E9D5FF',
              }}
            >
              <AccessTimeRoundedIcon sx={{ fontSize: 16, color: '#E9D5FF' }} />
              <Typography
                variant="body2"
                sx={{
                  fontSize: '14px',
                  color: '#E9D5FF',
                  fontWeight: 500,
                  lineHeight: 1.4,
                }}
              >
                Last Updated: {formattedTimestamp}
              </Typography>
            </Box>
          )}
        </>
      )}
    </Stack>
  );
}

export default WeatherApp;
