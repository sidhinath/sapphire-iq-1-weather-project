import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import '../App.css';
import InfoBox from './InfoBox';
import SearchBox from './SearchBox';
import { getWeatherInfo } from '../utils/weatherApi';

const DEFAULT_CITY = 'New Delhi';

function WeatherApp() {
  const [weatherInfo, setWeatherInfo] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const [isFahrenheit, setIsFahrenheit] = useState(false);

  const unit = isFahrenheit ? 'F' : 'C';

  const updateInfo = useCallback((newInfo) => {
    setWeatherInfo(newInfo);
    setLastUpdated(new Date());
    setApiError(null);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadDefaultCity = async () => {
      const result = await getWeatherInfo(DEFAULT_CITY);
      if (!isMounted) {
        return;
      }

      if (result.data) {
        updateInfo(result.data);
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
    <Stack spacing={3} alignItems="center" sx={{ width: '100%' }}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'center', sm: 'center' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ width: '100%' }}
      >
        <Box sx={{ textAlign: { xs: 'center', sm: 'left' } }}>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: '#ffffff',
            }}
          >
            Weather Forecast
          </Typography>
          <Typography
            variant="body1"
            sx={{
              mt: 0.5,
              fontSize: '0.95rem',
              color: '#E9D5FF',
              opacity: 0.9,
            }}
          >
            Dark Purple Glassmorphism UI
          </Typography>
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
      </Stack>

      <SearchBox updateInfo={updateInfo} onError={setApiError} />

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

      {isInitialLoading && !weatherInfo ? (
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 4 }}>
          <CircularProgress size={22} sx={{ color: '#d8b4fe' }} />
          <Typography
            variant="body2"
            sx={{ color: 'rgba(255, 255, 255, 0.78)' }}
          >
            Loading weather for {DEFAULT_CITY}...
          </Typography>
        </Stack>
      ) : (
        <InfoBox weatherInfo={weatherInfo} unit={unit} />
      )}

      {lastUpdated && (
        <Box className="last-updated-row">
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
