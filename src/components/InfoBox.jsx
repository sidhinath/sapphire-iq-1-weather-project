import { Box, Paper, Stack, Typography } from '@mui/material';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import AirRoundedIcon from '@mui/icons-material/AirRounded';
import CloudIcon from '@mui/icons-material/Cloud';
import DeviceThermostatOutlinedIcon from '@mui/icons-material/DeviceThermostatOutlined';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import ThermostatOutlinedIcon from '@mui/icons-material/ThermostatOutlined';
import ThunderstormIcon from '@mui/icons-material/Thunderstorm';
import UmbrellaIcon from '@mui/icons-material/Umbrella';
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined';
import WbSunnyIcon from '@mui/icons-material/WbSunny';

const STAR_PARTICLES = [
  { top: '12%', left: '14%', size: 3, duration: '3.4s', delay: '0s' },
  { top: '18%', left: '34%', size: 2, duration: '4.1s', delay: '0.7s' },
  { top: '10%', left: '58%', size: 3, duration: '3.8s', delay: '1.2s' },
  { top: '24%', left: '78%', size: 2.5, duration: '4.6s', delay: '0.4s' },
  { top: '14%', left: '88%', size: 3, duration: '3.2s', delay: '1.8s' },
  { top: '34%', left: '22%', size: 2, duration: '4.4s', delay: '1.5s' },
  { top: '32%', left: '68%', size: 2.5, duration: '3.9s', delay: '0.9s' },
  { top: '28%', left: '48%', size: 2, duration: '4.8s', delay: '2.1s' },
];

const SUN_MOTES = [
  { top: '18%', left: '72%', size: 6, duration: '4.2s', delay: '0s' },
  { top: '28%', left: '84%', size: 4, duration: '5.1s', delay: '0.8s' },
  { top: '22%', left: '58%', size: 5, duration: '4.6s', delay: '1.4s' },
  { top: '36%', left: '66%', size: 4, duration: '5.5s', delay: '0.5s' },
  { top: '14%', left: '46%', size: 3.5, duration: '4.8s', delay: '1.9s' },
  { top: '38%', left: '82%', size: 5, duration: '4.3s', delay: '1.1s' },
];

const RAIN_DROPS = [
  { left: '8%', height: 24, duration: '0.9s', delay: '0.1s' },
  { left: '15%', height: 30, duration: '0.78s', delay: '0.45s' },
  { left: '22%', height: 22, duration: '1.05s', delay: '0.2s' },
  { left: '29%', height: 28, duration: '0.84s', delay: '0.65s' },
  { left: '36%', height: 26, duration: '0.95s', delay: '0.05s' },
  { left: '44%', height: 32, duration: '0.75s', delay: '0.55s' },
  { left: '52%', height: 24, duration: '0.92s', delay: '0.3s' },
  { left: '59%', height: 29, duration: '0.82s', delay: '0.75s' },
  { left: '66%', height: 22, duration: '1.02s', delay: '0.18s' },
  { left: '74%', height: 31, duration: '0.79s', delay: '0.6s' },
  { left: '81%', height: 25, duration: '0.88s', delay: '0.35s' },
  { left: '88%', height: 28, duration: '0.86s', delay: '0.12s' },
  { left: '94%', height: 23, duration: '0.96s', delay: '0.5s' },
];

const SNOW_FLAKES = [
  { left: '10%', size: 5, duration: '6.8s', delay: '0s' },
  { left: '18%', size: 4, duration: '8.2s', delay: '1.2s' },
  { left: '27%', size: 6, duration: '7.1s', delay: '2.4s' },
  { left: '36%', size: 3.5, duration: '9.0s', delay: '0.6s' },
  { left: '45%', size: 5, duration: '6.5s', delay: '3.1s' },
  { left: '54%', size: 4, duration: '8.4s', delay: '1.8s' },
  { left: '63%', size: 5.5, duration: '7.4s', delay: '0.9s' },
  { left: '72%', size: 4, duration: '8.8s', delay: '2.7s' },
  { left: '81%', size: 6, duration: '6.9s', delay: '1.5s' },
  { left: '90%', size: 4.5, duration: '7.9s', delay: '0.3s' },
];

const convertTemp = (celsius, unit) => {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) {
    return null;
  }
  return unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
};

const formatTemp = (celsius, unit) => {
  const converted = convertTemp(celsius, unit);
  return converted !== null ? `${converted.toFixed(1)}°${unit}` : '--';
};

const formatMinMax = (minCelsius, maxCelsius, unit) => {
  const minVal = convertTemp(minCelsius, unit);
  const maxVal = convertTemp(maxCelsius, unit);
  if (minVal === null || maxVal === null) {
    return '--';
  }
  return `${minVal.toFixed(1)}° / ${maxVal.toFixed(1)}°${unit}`;
};

const getTempColor = (celsius) => {
  if (typeof celsius !== 'number' || Number.isNaN(celsius)) {
    return '#ffffff';
  }
  if (celsius > 30) {
    return '#FF6B6B';
  }
  if (celsius < 10) {
    return '#38BDF8';
  }
  return '#ffffff';
};

const resolveSceneType = ({ temp, weather, weatherMain }) => {
  const conditionText = `${weatherMain ?? ''} ${weather ?? ''}`.toLowerCase();
  const isThunder = /thunder|storm|lightning/.test(conditionText);
  const isRain = /rain|drizzle|shower/.test(conditionText);
  const isSnowCondition = /snow|ice|sleet|blizzard|freezing/.test(conditionText);
  const isCold = typeof temp === 'number' && !Number.isNaN(temp) && temp <= 10;
  const isMistOrCloud = /mist|haze|fog|smoke|dust|cloud|overcast/.test(conditionText);
  const isClearOrWarm =
    /clear|sun/.test(conditionText) ||
    (typeof temp === 'number' && !Number.isNaN(temp) && temp > 25);

  if (isThunder) return 'thunderstorm';
  if (isRain) return 'rain';
  if (isSnowCondition || isCold) return 'snow';
  if (isMistOrCloud) return 'mist';
  if (isClearOrWarm) return 'sunny';
  return 'mist';
};

const getWeatherTheme = ({ temp, weather, weatherMain }) => {
  const sceneType = resolveSceneType({ temp, weather, weatherMain });
  const isFreezing = typeof temp === 'number' && !Number.isNaN(temp) && temp <= 0;

  const baseIconSx = {
    fontSize: { xs: 60, sm: 74 },
    flexShrink: 0,
  };

  const themeMap = {
    thunderstorm: {
      sceneType,
      isFreezing,
      icon: (
        <ThunderstormIcon
          sx={{
            ...baseIconSx,
            color: '#FACC15',
            filter: 'drop-shadow(0 0 18px rgba(192, 132, 252, 0.85))',
          }}
        />
      ),
      cardBorder: '1px solid rgba(192, 132, 252, 0.45)',
      cardShadow:
        '0 16px 48px rgba(10, 6, 30, 0.65), 0 0 32px rgba(147, 51, 234, 0.35)',
      miniCardBorder: '1px solid rgba(192, 132, 252, 0.28)',
    },
    rain: {
      sceneType,
      isFreezing,
      icon: (
        <UmbrellaIcon
          sx={{
            ...baseIconSx,
            color: '#60A5FA',
            filter: 'drop-shadow(0 0 16px rgba(96, 165, 250, 0.7))',
          }}
        />
      ),
      cardBorder: '1px solid rgba(96, 165, 250, 0.38)',
      cardShadow:
        '0 16px 48px rgba(10, 6, 30, 0.65), 0 0 30px rgba(59, 130, 246, 0.25)',
      miniCardBorder: '1px solid rgba(147, 197, 253, 0.24)',
    },
    snow: {
      sceneType,
      isFreezing,
      icon: (
        <AcUnitIcon
          sx={{
            ...baseIconSx,
            color: '#BAE6FD',
            filter: 'drop-shadow(0 0 18px rgba(56, 189, 248, 0.8))',
          }}
        />
      ),
      cardBorder: isFreezing
        ? '1px solid rgba(186, 230, 253, 0.55)'
        : '1px solid rgba(125, 211, 252, 0.4)',
      cardShadow:
        '0 16px 48px rgba(10, 6, 30, 0.65), 0 0 32px rgba(56, 189, 248, 0.28)',
      miniCardBorder: '1px solid rgba(186, 230, 253, 0.28)',
    },
    sunny: {
      sceneType,
      isFreezing,
      icon: (
        <WbSunnyIcon
          sx={{
            ...baseIconSx,
            color: temp > 30 ? '#FF6B6B' : '#FBBF24',
            filter:
              temp > 30
                ? 'drop-shadow(0 0 18px rgba(255, 107, 107, 0.75))'
                : 'drop-shadow(0 0 18px rgba(251, 191, 36, 0.72))',
          }}
        />
      ),
      cardBorder:
        temp > 30
          ? '1px solid rgba(255, 107, 107, 0.4)'
          : '1px solid rgba(251, 191, 36, 0.38)',
      cardShadow:
        '0 16px 48px rgba(10, 6, 30, 0.65), 0 0 30px rgba(245, 158, 11, 0.24)',
      miniCardBorder: '1px solid rgba(253, 224, 71, 0.22)',
    },
    mist: {
      sceneType,
      isFreezing,
      icon: (
        <CloudIcon
          sx={{
            ...baseIconSx,
            color: '#E9D5FF',
            filter: 'drop-shadow(0 0 16px rgba(192, 132, 252, 0.6))',
          }}
        />
      ),
      cardBorder: '1px solid rgba(216, 180, 254, 0.3)',
      cardShadow:
        '0 16px 48px rgba(10, 6, 30, 0.65), 0 0 28px rgba(139, 92, 246, 0.25)',
      miniCardBorder: '1px solid rgba(216, 180, 254, 0.22)',
    },
  };

  return themeMap[sceneType];
};

function CloudSilhouette({ className, fill }) {
  return (
    <svg
      className={className}
      viewBox="0 0 320 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M44 92H274C294 92 308 79 308 63C308 48 296 36 280 35C274 16 255 4 233 4C215 4 199 13 190 27C182 21 171 17 159 17C134 17 114 35 111 58C105 55 98 53 91 53C65 53 44 70 44 92Z"
        fill={fill}
      />
    </svg>
  );
}

function WeatherScene({ sceneType }) {
  return (
    <Box className="weather-scene" aria-hidden="true">
      {sceneType === 'mist' && (
        <>
          {STAR_PARTICLES.map((star, idx) => (
            <span
              key={`star-${idx}`}
              className="scene-star"
              style={{
                top: star.top,
                left: star.left,
                width: `${star.size}px`,
                height: `${star.size}px`,
                animationDuration: star.duration,
                animationDelay: star.delay,
              }}
            />
          ))}
          <CloudSilhouette
            className="scene-cloud scene-cloud--one"
            fill="rgba(109, 40, 217, 0.28)"
          />
          <CloudSilhouette
            className="scene-cloud scene-cloud--two"
            fill="rgba(139, 92, 246, 0.2)"
          />
          <CloudSilhouette
            className="scene-cloud scene-cloud--three"
            fill="rgba(76, 29, 149, 0.34)"
          />
        </>
      )}

      {sceneType === 'sunny' && (
        <>
          <span className="scene-sun-beams" />
          <span className="scene-sun-flare" />
          {SUN_MOTES.map((mote, idx) => (
            <span
              key={`mote-${idx}`}
              className="scene-mote"
              style={{
                top: mote.top,
                left: mote.left,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                animationDuration: mote.duration,
                animationDelay: mote.delay,
              }}
            />
          ))}
        </>
      )}

      {(sceneType === 'rain' || sceneType === 'thunderstorm') && (
        <>
          {RAIN_DROPS.map((drop, idx) => (
            <span
              key={`drop-${idx}`}
              className="scene-raindrop"
              style={{
                left: drop.left,
                height: `${drop.height}px`,
                animationDuration: drop.duration,
                animationDelay: drop.delay,
              }}
            />
          ))}
          {sceneType === 'thunderstorm' && <span className="scene-lightning" />}
        </>
      )}

      {sceneType === 'snow' && (
        <>
          {SNOW_FLAKES.map((flake, idx) => (
            <span
              key={`flake-${idx}`}
              className="scene-snowflake"
              style={{
                left: flake.left,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
              }}
            />
          ))}
          <span className="scene-icy-bottom-glow" />
        </>
      )}
    </Box>
  );
}

function InfoBox({ weatherInfo, unit = 'C' }) {
  if (!weatherInfo) {
    return null;
  }

  const {
    city,
    country,
    temp,
    tempMin,
    tempMax,
    humidity,
    feelsLike,
    weather,
    weatherMain,
    windSpeed,
  } = weatherInfo;

  const tempColor = getTempColor(temp);
  const visuals = getWeatherTheme({ temp, weather, weatherMain });
  const locationLabel = country ? `${city}, ${country}` : city;

  const metrics = [
    {
      label: 'Feels Like',
      value: formatTemp(feelsLike, unit),
      icon: <ThermostatOutlinedIcon sx={{ fontSize: 22, color: '#d8b4fe' }} />,
    },
    {
      label: 'Humidity',
      value:
        typeof humidity === 'number' && !Number.isNaN(humidity)
          ? `${humidity}%`
          : '--',
      icon: <WaterDropOutlinedIcon sx={{ fontSize: 22, color: '#38bdf8' }} />,
    },
    {
      label: 'Min / Max Temp',
      value: formatMinMax(tempMin, tempMax, unit),
      icon: (
        <DeviceThermostatOutlinedIcon
          sx={{ fontSize: 22, color: '#f9a8d4' }}
        />
      ),
    },
    {
      label: 'Wind Speed',
      value:
        typeof windSpeed === 'number' && !Number.isNaN(windSpeed)
          ? `${windSpeed} m/s`
          : '--',
      icon: <AirRoundedIcon sx={{ fontSize: 22, color: '#a5b4fc' }} />,
    },
  ];

  return (
    <Paper
      elevation={0}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        p: { xs: 3, sm: 4 },
        borderRadius: '24px',
        background:
          'linear-gradient(160deg, rgba(24, 20, 58, 0.88) 0%, rgba(45, 18, 72, 0.82) 100%)',
        border: visuals.cardBorder,
        boxShadow: visuals.cardShadow,
        color: '#ffffff',
        transition: 'border-color 0.4s ease, box-shadow 0.4s ease',
      }}
    >
      <WeatherScene sceneType={visuals.sceneType} />

      <Stack
        spacing={3}
        alignItems="center"
        sx={{ position: 'relative', zIndex: 2 }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            width: '100%',
            gap: 1.25,
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="center"
            spacing={0.75}
          >
            <LocationOnOutlinedIcon
              sx={{
                fontSize: 24,
                color: visuals.isFreezing ? '#BAE6FD' : '#d8b4fe',
              }}
            />
            <Typography
              variant="h5"
              component="h2"
              sx={{
                fontWeight: 700,
                color: '#ffffff',
                letterSpacing: '-0.01em',
              }}
            >
              {locationLabel}
            </Typography>
          </Stack>

          {weather && (
            <Typography
              variant="body1"
              sx={{
                color: visuals.isFreezing
                  ? 'rgba(224, 242, 254, 0.94)'
                  : '#E9D5FF',
                textTransform: 'capitalize',
                fontWeight: 500,
              }}
            >
              {weather}
            </Typography>
          )}

          <Box sx={{ my: 0.5 }}>{visuals.icon}</Box>

          <Typography
            component="div"
            sx={{
              fontSize: { xs: '3.5rem', sm: '4.5rem' },
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              color: tempColor,
            }}
          >
            {formatTemp(temp, unit)}
          </Typography>
        </Box>

        <Box
          sx={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
            gap: 2,
            textAlign: 'left',
          }}
        >
          {metrics.map((metric) => (
            <Box
              key={metric.label}
              sx={{
                p: 2.25,
                borderRadius: '16px',
                background: 'rgba(17, 14, 46, 0.56)',
                border: visuals.miniCardBorder,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1} mb={0.75}>
                {metric.icon}
                <Typography
                  variant="body2"
                  sx={{
                    color: visuals.isFreezing
                      ? 'rgba(224, 242, 254, 0.92)'
                      : '#E9D5FF',
                    fontWeight: 600,
                    fontSize: '0.9rem',
                  }}
                >
                  {metric.label}
                </Typography>
              </Stack>

              <Typography
                variant="h6"
                component="p"
                sx={{
                  color: '#ffffff',
                  fontWeight: 700,
                  fontSize: { xs: '1.35rem', sm: '1.5rem' },
                  lineHeight: 1.2,
                }}
              >
                {metric.value}
              </Typography>
            </Box>
          ))}
        </Box>
      </Stack>
    </Paper>
  );
}

export default InfoBox;
