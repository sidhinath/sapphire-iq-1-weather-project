import { Box, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import AirRoundedIcon from '@mui/icons-material/AirRounded';
import {
  AQI_GRADIENT,
  AQI_MAX,
  calculateAQI,
  getAQICategory,
} from '../utils/airQuality';
import '../App.css';

const formatPollutant = (value) =>
  typeof value === 'number' && Number.isFinite(value)
    ? value.toFixed(1)
    : '--';

function AirQualityCard({ airQuality, isLoading = false }) {
  const aqi = calculateAQI(airQuality?.pm2_5);
  const category = getAQICategory(aqi);
  const hasData = aqi !== null && category !== null;
  const showReadings = isLoading || hasData;
  const position = hasData
    ? Math.min(100, Math.max(0, (aqi / AQI_MAX) * 100))
    : 0;

  const pollutantTiles = [
    { key: 'pm2_5', label: 'PM2.5', value: airQuality?.pm2_5 },
    { key: 'pm10', label: 'PM10', value: airQuality?.pm10 },
  ];

  return (
    <Paper
      elevation={0}
      className="bento-companion-card aqi-card"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.75,
        p: { xs: 2.5, sm: 3 },
        borderRadius: '24px',
        background: 'rgba(20, 16, 52, 0.78)',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        borderTop: '1px solid rgba(255, 255, 255, 0.25)',
        boxShadow:
          '0 18px 42px rgba(15, 10, 40, 0.55), 0 0 24px rgba(139, 92, 246, 0.12)',
        color: '#FFFFFF',
        '--aqi-color': category?.color ?? '#A78BFA',
        '--aqi-glow': category?.glow ?? 'rgba(167, 139, 250, 0.32)',
      }}
    >
      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        <Stack direction="row" sx={{ alignItems: 'center', gap: 1 }}>
          <AirRoundedIcon sx={{ fontSize: 19, color: '#7DD3FC' }} />
          <Typography
            variant="subtitle1"
            component="h3"
            sx={{ fontWeight: 700, color: '#FFFFFF', letterSpacing: '-0.01em' }}
          >
            Live Air Quality
          </Typography>
        </Stack>

        {hasData ? (
          <Box
            className="aqi-badge"
            sx={{
              '--aqi-color': category.color,
              '--aqi-background': category.background,
              '--aqi-border': category.border,
              '--aqi-glow': category.glow,
            }}
          >
            <Box component="span" className="aqi-badge-dot" />
            {category.label}
          </Box>
        ) : isLoading ? (
          <CircularProgress size={16} sx={{ color: '#7DD3FC' }} />
        ) : null}
      </Stack>

      {showReadings ? (
        <>
          <Stack
            direction="row"
            sx={{ alignItems: 'flex-end', gap: 1.5, flexWrap: 'wrap' }}
          >
            <Typography component="p" className="aqi-value">
              {isLoading ? '--' : aqi}
            </Typography>
            <Stack sx={{ gap: 0.25, pb: 0.85 }}>
              <Typography component="span" className="aqi-value-label">
                US AQI
              </Typography>
              <Typography component="span" className="aqi-value-caption">
                PM2.5 · 0–{AQI_MAX} scale
              </Typography>
            </Stack>
          </Stack>

          <Box
            className="aqi-scale"
            role="progressbar"
            aria-label="Air quality index"
            aria-valuemin={0}
            aria-valuemax={AQI_MAX}
            aria-valuenow={hasData ? aqi : undefined}
            aria-valuetext={hasData ? `${aqi}, ${category.label}` : undefined}
            aria-busy={isLoading || undefined}
          >
            <Box className="aqi-scale-track-wrap">
              <Box className="aqi-scale-track">
                <Box
                  className="aqi-scale-gradient"
                  sx={{
                    backgroundImage: AQI_GRADIENT,
                    opacity: hasData ? 1 : 0.32,
                  }}
                />
                {hasData && (
                  <Box
                    className="aqi-scale-unreached"
                    sx={{ left: `${position}%` }}
                  />
                )}
              </Box>
              {hasData && (
                <Box
                  className="aqi-scale-thumb"
                  sx={{
                    left: `${position}%`,
                    '--aqi-color': category.color,
                    '--aqi-glow': category.glow,
                  }}
                />
              )}
            </Box>
            <Stack
              direction="row"
              sx={{ justifyContent: 'space-between', mt: 0.75 }}
            >
              <Typography component="span" className="aqi-scale-label">
                0
              </Typography>
              <Typography component="span" className="aqi-scale-label">
                {AQI_MAX}
              </Typography>
            </Stack>
          </Box>

          <Box className="aqi-tiles">
            {pollutantTiles.map((tile) => (
              <Box key={tile.key} className="bento-metric-tile aqi-tile">
                <Typography component="span" className="aqi-tile-label">
                  {tile.label}
                </Typography>
                <Typography component="p" className="aqi-tile-value">
                  {isLoading ? '--' : formatPollutant(tile.value)}
                  <Box component="span" className="aqi-tile-unit">
                    µg/m³
                  </Box>
                </Typography>
              </Box>
            ))}
          </Box>
        </>
      ) : (
        <Typography
          variant="body2"
          sx={{ color: 'rgba(233, 213, 255, 0.72)', py: 1, fontSize: '0.88rem' }}
        >
          Air quality data is unavailable for this location.
        </Typography>
      )}
    </Paper>
  );
}

export default AirQualityCard;
