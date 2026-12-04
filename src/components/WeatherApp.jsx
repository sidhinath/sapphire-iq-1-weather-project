import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import '../App.css';
import CompanionPanel from './CompanionPanel';
import InfoBox from './InfoBox';
import SearchBox from './SearchBox';
import { getForecastInfo, getWeatherInfo } from '../utils/weatherApi';

const DEFAULT_CITY = 'New Delhi';
const QUICK_CITIES = [
  'New Delhi',
  'Ghaziabad',
  'Greater Noida',
  'Mumbai',
  'Bengaluru',
  'London',
];

function WeatherApp() {
  const [weatherInfo, setWeatherInfo] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isQuickLoading, setIsQuickLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [correctionNote, setCorrectionNote] = useState('');
  const [isFahrenheit, setIsFahrenheit] = useState(false);

  const unit = isFahrenheit ? 'F' : 'C';

  const updateInfo = useCallback((newInfo, meta = {}) => {
    setWeatherInfo(newInfo);
    if (Array.isArray(meta?.forecast)) {
      setForecast(meta.forecast);
    }
    setLastUpdated(new Date());
    setApiError(null);
    if (meta?.correctedFrom) {
      setCorrectionNote(
        `Showing weather for ${newInfo.city} (corrected from "${meta.correctedFrom}")`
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

  const handleQuickCitySelect = async (cityName) => {
    if (isQuickLoading) {
      return;
    }
    setApiError(null);
    setCorrectionNote('');
    setIsQuickLoading(true);
    const [weatherResult, forecastData] = await Promise.all([
      getWeatherInfo(cityName),
      getForecastInfo(cityName),
    ]);
    setIsQuickLoading(false);

    if (weatherResult.data) {
      updateInfo(weatherResult.data, { forecast: forecastData });
    } else {
      handleSearchError({
        status: weatherResult.status,
        message:
          weatherResult.error || `Unable to load weather for ${cityName}.`,
        city: cityName,
      });
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadDefaultCity = async () => {
      const [result, defaultForecast] = await Promise.all([
        getWeatherInfo(DEFAULT_CITY),
        getForecastInfo(DEFAULT_CITY),
      ]);
      if (!isMounted) {
        return;
      }

      if (result.data) {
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

  const formattedTimestamp = lastUpdated
    ? lastUpdated.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    : '';

  return (
    <Stack
      spacing={3}
      alignItems="center"
      sx={{
        width: '100%',
        maxWidth: '1120px',
        margin: '0 auto',
        padding: { xs: '16px', sm: '24px' },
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

      {/* Search Bar & Quick-Select City Chips */}
      <Stack spacing={1.75} alignItems="center" sx={{ width: '100%' }}>
        <Box sx={{ width: '100%', maxWidth: '100%' }}>
          <SearchBox updateInfo={updateInfo} onError={handleSearchError} />
        </Box>

        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 1,
            width: '100%',
          }}
        >
          {QUICK_CITIES.map((chipCity) => {
            const isActive =
              weatherInfo?.city?.toLowerCase() === chipCity.toLowerCase();
            return (
              <Chip
                key={chipCity}
                label={chipCity}
                clickable
                disabled={isQuickLoading}
                onClick={() => handleQuickCitySelect(chipCity)}
                className={`quick-city-chip${isActive ? ' quick-city-chip--active' : ''}`}
                sx={{
                  borderRadius: '999px',
                  px: 0.75,
                  height: 34,
                  fontSize: '0.85rem',
                  fontWeight: isActive ? 600 : 500,
                  color: isActive ? '#FFFFFF' : '#E9D5FF',
                  backgroundColor: isActive
                    ? 'rgba(168, 85, 247, 0.32)'
                    : 'rgba(255, 255, 255, 0.06)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: isActive
                    ? '1px solid #A855F7'
                    : '1px solid rgba(216, 180, 254, 0.22)',
                  boxShadow: isActive
                    ? '0 0 16px rgba(168, 85, 247, 0.32)'
                    : 'none',
                  transition:
                    'background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease',
                  '&:hover': {
                    backgroundColor: isActive
                      ? 'rgba(168, 85, 247, 0.4)'
                      : 'rgba(168, 85, 247, 0.18)',
                    borderColor: 'rgba(192, 132, 252, 0.55)',
                    transform: 'translateY(-1px)',
                  },
                }}
              />
            );
          })}
        </Box>
      </Stack>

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
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 6 }}>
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
            <InfoBox weatherInfo={weatherInfo} unit={unit} />
            <CompanionPanel
              weatherInfo={weatherInfo}
              forecast={forecast}
              unit={unit}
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
    </Stack>
  );
}

export default WeatherApp;
