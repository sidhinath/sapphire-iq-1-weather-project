import { Box, Paper, Stack, Typography } from '@mui/material';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import CloudIcon from '@mui/icons-material/Cloud';
import NightsStayOutlinedIcon from '@mui/icons-material/NightsStayOutlined';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import SpeedOutlinedIcon from '@mui/icons-material/SpeedOutlined';
import ThunderstormIcon from '@mui/icons-material/Thunderstorm';
import UmbrellaIcon from '@mui/icons-material/Umbrella';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import WbTwilightIcon from '@mui/icons-material/WbTwilight';
import '../App.css';
import AirQualityCard from './AirQualityCard';
import { formatCityTime, formatTemp } from '../utils/weatherApi';

const renderMiniWeatherIcon = ({ temp, weather, weatherMain }) => {
  const conditionText = `${weatherMain ?? ''} ${weather ?? ''}`.toLowerCase();
  const baseSx = { fontSize: 26 };

  if (/thunder|storm|lightning/.test(conditionText)) {
    return <ThunderstormIcon sx={{ ...baseSx, color: '#FACC15' }} />;
  }
  if (/rain|drizzle|shower/.test(conditionText)) {
    return <UmbrellaIcon sx={{ ...baseSx, color: '#60A5FA' }} />;
  }
  if (
    /snow|ice|sleet|blizzard|freezing/.test(conditionText) ||
    (typeof temp === 'number' && temp <= 10)
  ) {
    return <AcUnitIcon sx={{ ...baseSx, color: '#BAE6FD' }} />;
  }
  if (
    /clear|sun/.test(conditionText) ||
    (typeof temp === 'number' && temp > 25)
  ) {
    return <WbSunnyIcon sx={{ ...baseSx, color: '#FBBF24' }} />;
  }
  return <CloudIcon sx={{ ...baseSx, color: '#E9D5FF' }} />;
};

function CompanionPanel({
  weatherInfo,
  forecast = [],
  unit = 'C',
  airQuality = null,
  isAirQualityLoading = false,
}) {
  if (!weatherInfo) {
    return null;
  }

  const { sunrise, sunset, timezone, pressure, visibility, visibilityKm: rawVisKm } =
    weatherInfo;

  const visibilityKm =
    typeof rawVisKm === 'number' && !Number.isNaN(rawVisKm)
      ? `${rawVisKm.toFixed(1)} km`
      : typeof visibility === 'number' && !Number.isNaN(visibility)
        ? `${(visibility / 1000).toFixed(1)} km`
        : '--';

  const atmosphereTiles = [
    {
      label: 'Sunrise',
      value: formatCityTime(sunrise, timezone),
      icon: <WbTwilightIcon sx={{ fontSize: 19, color: '#FBBF24' }} />,
      badgeBg: 'rgba(251, 191, 36, 0.16)',
      badgeBorder: '1px solid rgba(251, 191, 36, 0.32)',
    },
    {
      label: 'Sunset',
      value: formatCityTime(sunset, timezone),
      icon: <NightsStayOutlinedIcon sx={{ fontSize: 19, color: '#FB923C' }} />,
      badgeBg: 'rgba(251, 146, 60, 0.16)',
      badgeBorder: '1px solid rgba(251, 146, 60, 0.32)',
    },
    {
      label: 'Pressure',
      value:
        typeof pressure === 'number' && !Number.isNaN(pressure)
          ? `${pressure} hPa`
          : '--',
      icon: <SpeedOutlinedIcon sx={{ fontSize: 19, color: '#C084FC' }} />,
      badgeBg: 'rgba(168, 85, 247, 0.18)',
      badgeBorder: '1px solid rgba(168, 85, 247, 0.34)',
    },
    {
      label: 'Visibility',
      value: visibilityKm,
      icon: <VisibilityOutlinedIcon sx={{ fontSize: 19, color: '#22D3EE' }} />,
      badgeBg: 'rgba(34, 211, 238, 0.16)',
      badgeBorder: '1px solid rgba(34, 211, 238, 0.32)',
    },
  ];

  return (
    <Box
      className="bento-right-column"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '24px',
        width: '100%',
        height: '100%',
      }}
    >
      {/* Card 1: Today's Forecast Strip */}
      <Paper
        elevation={0}
        className="bento-companion-card"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          p: { xs: 2.5, sm: 3 },
          borderRadius: '24px',
          background: 'rgba(20, 16, 52, 0.78)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          borderTop: '1px solid rgba(255, 255, 255, 0.25)',
          boxShadow:
            '0 18px 42px rgba(15, 10, 40, 0.55), 0 0 24px rgba(139, 92, 246, 0.12)',
          color: '#FFFFFF',
        }}
      >
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <ScheduleRoundedIcon sx={{ fontSize: 19, color: '#C4B5FD' }} />
          <Typography
            variant="subtitle1"
            component="h3"
            sx={{ fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.01em' }}
          >
            Today&apos;s Forecast
          </Typography>
        </Stack>

        {forecast.length > 0 ? (
          <Box
            className="bento-forecast-grid"
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '12px',
              width: '100%',
            }}
          >
            {forecast.map((slot) => (
              <Box
                key={slot.dt}
                className="bento-metric-tile bento-forecast-tile"
                sx={{
                  borderRadius: '18px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  padding: '16px 8px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  gap: 1.25,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: '#C4B5FD',
                  }}
                >
                  {slot.timeLabel}
                </Typography>

                {renderMiniWeatherIcon(slot)}

                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: '1rem', sm: '1.1rem' },
                    color: '#FFFFFF',
                  }}
                >
                  {formatTemp(slot.temp, unit, 0)}
                </Typography>
              </Box>
            ))}
          </Box>
        ) : (
          <Typography
            variant="body2"
            sx={{ color: 'rgba(233, 213, 255, 0.72)', py: 1 }}
          >
            Hourly forecast unavailable for this location.
          </Typography>
        )}
      </Paper>

      {/* Card 2: Live Air Quality (AQI & Particulate Matter) */}
      <AirQualityCard
        airQuality={airQuality}
        isLoading={isAirQualityLoading}
      />

      {/* Card 3: Sun & Atmosphere Card */}
      <Paper
        elevation={0}
        className="bento-companion-card bento-companion-card--grow"
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: { xs: 2.5, sm: 3 },
          borderRadius: '24px',
          background: 'rgba(20, 16, 52, 0.78)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          borderTop: '1px solid rgba(255, 255, 255, 0.25)',
          boxShadow:
            '0 18px 42px rgba(15, 10, 40, 0.55), 0 0 24px rgba(139, 92, 246, 0.12)',
          color: '#FFFFFF',
        }}
      >
        <Stack
          direction="row"
          spacing={1}
          sx={{ alignItems: 'center', mb: 2 }}
        >
          <WbTwilightIcon sx={{ fontSize: 19, color: '#FBBF24' }} />
          <Typography
            variant="subtitle1"
            component="h3"
            sx={{ fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.01em' }}
          >
            Sun &amp; Atmosphere
          </Typography>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: { xs: 1.5, sm: 1.75 },
            textAlign: 'left',
          }}
        >
          {atmosphereTiles.map((tile) => (
            <Box
              key={tile.label}
              className="bento-metric-tile"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '10px',
                borderRadius: '20px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                padding: { xs: '14px 12px', sm: '16px 18px' },
              }}
            >
              <Stack
                direction="row"
                spacing={{ xs: 0.9, sm: 1.25 }}
                sx={{ alignItems: 'center' }}
              >
                <Box
                  sx={{
                    width: { xs: 30, sm: 34 },
                    height: { xs: 30, sm: 34 },
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: tile.badgeBg,
                    border: tile.badgeBorder,
                    flexShrink: 0,
                  }}
                >
                  {tile.icon}
                </Box>
                <Typography
                  variant="body2"
                  className="bento-metric-label"
                  sx={{
                    color: '#E9D5FF',
                    fontWeight: 500,
                    fontSize: { xs: '13px', sm: '14px' },
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tile.label}
                </Typography>
              </Stack>

              <Typography
                variant="h6"
                component="p"
                sx={{
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: { xs: '1.15rem', sm: '1.35rem' },
                  lineHeight: 1.2,
                  m: 0,
                }}
              >
                {tile.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Paper>
    </Box>
  );
}

export default CompanionPanel;
