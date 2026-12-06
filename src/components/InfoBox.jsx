import { Box, Paper, Stack, Typography } from '@mui/material';
import AcUnitIcon from '@mui/icons-material/AcUnit';
import AirRoundedIcon from '@mui/icons-material/AirRounded';
import ArrowDownwardRoundedIcon from '@mui/icons-material/ArrowDownwardRounded';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import CloudIcon from '@mui/icons-material/Cloud';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import ThunderstormIcon from '@mui/icons-material/Thunderstorm';
import UmbrellaIcon from '@mui/icons-material/Umbrella';
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined';
import WbSunnyIcon from '@mui/icons-material/WbSunny';
import '../App.css';
import { formatTemp } from '../utils/weatherApi';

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

const getHeroTempStyle = (celsius) => {
  if (typeof celsius === 'number' && !Number.isNaN(celsius)) {
    if (celsius > 30) {
      return {
        background: 'linear-gradient(180deg, #FFFFFF 0%, #FF8A8A 100%)',
        filter: 'drop-shadow(0 4px 18px rgba(255, 107, 107, 0.35))',
      };
    }
    if (celsius < 10) {
      return {
        background: 'linear-gradient(180deg, #FFFFFF 0%, #7DD3FC 100%)',
        filter: 'drop-shadow(0 4px 18px rgba(56, 189, 248, 0.35))',
      };
    }
  }
  return {
    background: 'linear-gradient(180deg, #FFFFFF 0%, #E9D5FF 100%)',
    filter: 'drop-shadow(0 4px 18px rgba(192, 132, 252, 0.3))',
  };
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
    fontSize: { xs: 50, sm: 58 },
    flexShrink: 0,
  };

  const themeMap = {
    thunderstorm: {
      sceneType,
      isFreezing,
      auraBackground:
        'radial-gradient(circle, rgba(168, 85, 247, 0.32) 0%, rgba(250, 204, 21, 0.12) 55%, rgba(255, 255, 255, 0.04) 100%)',
      auraBorder: '1px solid rgba(192, 132, 252, 0.35)',
      auraShadow: '0 0 28px rgba(168, 85, 247, 0.35)',
      icon: (
        <ThunderstormIcon
          sx={{
            ...baseIconSx,
            color: '#FACC15',
            filter: 'drop-shadow(0 0 14px rgba(250, 204, 21, 0.65))',
          }}
        />
      ),
    },
    rain: {
      sceneType,
      isFreezing,
      auraBackground:
        'radial-gradient(circle, rgba(96, 165, 250, 0.28) 0%, rgba(59, 130, 246, 0.1) 60%, rgba(255, 255, 255, 0.04) 100%)',
      auraBorder: '1px solid rgba(96, 165, 250, 0.32)',
      auraShadow: '0 0 26px rgba(59, 130, 246, 0.28)',
      icon: (
        <UmbrellaIcon
          sx={{
            ...baseIconSx,
            color: '#60A5FA',
            filter: 'drop-shadow(0 0 14px rgba(96, 165, 250, 0.65))',
          }}
        />
      ),
    },
    snow: {
      sceneType,
      isFreezing,
      auraBackground:
        'radial-gradient(circle, rgba(56, 189, 248, 0.28) 0%, rgba(186, 230, 253, 0.1) 60%, rgba(255, 255, 255, 0.04) 100%)',
      auraBorder: isFreezing
        ? '1px solid rgba(186, 230, 253, 0.45)'
        : '1px solid rgba(125, 211, 252, 0.35)',
      auraShadow: '0 0 28px rgba(56, 189, 248, 0.32)',
      icon: (
        <AcUnitIcon
          sx={{
            ...baseIconSx,
            color: '#BAE6FD',
            filter: 'drop-shadow(0 0 14px rgba(56, 189, 248, 0.75))',
          }}
        />
      ),
    },
    sunny: {
      sceneType,
      isFreezing,
      auraBackground:
        temp > 30
          ? 'radial-gradient(circle, rgba(255, 107, 107, 0.3) 0%, rgba(251, 146, 60, 0.12) 60%, rgba(255, 255, 255, 0.04) 100%)'
          : 'radial-gradient(circle, rgba(251, 191, 36, 0.28) 0%, rgba(245, 158, 11, 0.1) 60%, rgba(255, 255, 255, 0.04) 100%)',
      auraBorder:
        temp > 30
          ? '1px solid rgba(255, 107, 107, 0.35)'
          : '1px solid rgba(251, 191, 36, 0.35)',
      auraShadow:
        temp > 30
          ? '0 0 28px rgba(255, 107, 107, 0.3)'
          : '0 0 28px rgba(251, 191, 36, 0.28)',
      icon: (
        <WbSunnyIcon
          sx={{
            ...baseIconSx,
            color: temp > 30 ? '#FF6B6B' : '#FBBF24',
            filter:
              temp > 30
                ? 'drop-shadow(0 0 14px rgba(255, 107, 107, 0.7))'
                : 'drop-shadow(0 0 14px rgba(251, 191, 36, 0.7))',
          }}
        />
      ),
    },
    mist: {
      sceneType,
      isFreezing,
      auraBackground:
        'radial-gradient(circle, rgba(168, 85, 247, 0.26) 0%, rgba(196, 181, 253, 0.1) 60%, rgba(255, 255, 255, 0.04) 100%)',
      auraBorder: '1px solid rgba(216, 180, 254, 0.3)',
      auraShadow: '0 0 26px rgba(139, 92, 246, 0.28)',
      icon: (
        <CloudIcon
          sx={{
            ...baseIconSx,
            color: '#E9D5FF',
            filter: 'drop-shadow(0 0 14px rgba(192, 132, 252, 0.6))',
          }}
        />
      ),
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

  const heroTempStyle = getHeroTempStyle(temp);
  const visuals = getWeatherTheme({ temp, weather, weatherMain });
  const locationLabel = country ? `${city}, ${country}` : city;

  const bentoMetrics = [
    {
      label: 'Humidity',
      value:
        typeof humidity === 'number' && !Number.isNaN(humidity)
          ? `${humidity}%`
          : '--',
      icon: <WaterDropOutlinedIcon sx={{ fontSize: 19, color: '#22D3EE' }} />,
      badgeBg: 'rgba(34, 211, 238, 0.16)',
      badgeBorder: '1px solid rgba(34, 211, 238, 0.32)',
    },
    {
      label: 'Wind Speed',
      value:
        typeof windSpeed === 'number' && !Number.isNaN(windSpeed)
          ? `${windSpeed} m/s`
          : '--',
      icon: <AirRoundedIcon sx={{ fontSize: 19, color: '#C084FC' }} />,
      badgeBg: 'rgba(168, 85, 247, 0.18)',
      badgeBorder: '1px solid rgba(168, 85, 247, 0.34)',
    },
    {
      label: 'Min Temp',
      value: formatTemp(tempMin, unit),
      icon: (
        <ArrowDownwardRoundedIcon sx={{ fontSize: 19, color: '#38BDF8' }} />
      ),
      badgeBg: 'rgba(56, 189, 248, 0.16)',
      badgeBorder: '1px solid rgba(56, 189, 248, 0.32)',
    },
    {
      label: 'Max Temp',
      value: formatTemp(tempMax, unit),
      icon: <ArrowUpwardRoundedIcon sx={{ fontSize: 19, color: '#FF6B6B' }} />,
      badgeBg: 'rgba(255, 107, 107, 0.16)',
      badgeBorder: '1px solid rgba(255, 107, 107, 0.34)',
    },
  ];

  return (
    <Paper
      elevation={0}
      className="bento-weather-card"
      sx={{
        position: 'relative',
        overflow: 'hidden',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        p: { xs: 2.75, sm: 3.5 },
        borderRadius: '28px',
        background: 'rgba(20, 16, 52, 0.78)',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        borderTop: '1px solid rgba(255, 255, 255, 0.28)',
        boxShadow:
          '0 20px 50px rgba(15, 10, 40, 0.6), 0 0 30px rgba(139, 92, 246, 0.15)',
        color: '#ffffff',
      }}
    >
      <WeatherScene sceneType={visuals.sceneType} />

      <Stack
        spacing={3}
        sx={{
          position: 'relative',
          zIndex: 2,
          flexGrow: 1,
          justifyContent: 'space-between',
        }}
      >
        {/* Split Hero Top Section */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            width: '100%',
          }}
        >
          {/* Left Side: City Badge, Hero Temperature, Feels Like Pill */}
          <Stack
            spacing={1.25}
            sx={{ minWidth: 0, textAlign: 'left', alignItems: 'flex-start' }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1.5,
                py: 0.5,
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(216, 180, 254, 0.28)',
                maxWidth: '100%',
              }}
            >
              <LocationOnOutlinedIcon
                sx={{
                  fontSize: 17,
                  color: visuals.isFreezing ? '#BAE6FD' : '#C4B5FD',
                  flexShrink: 0,
                }}
              />
              <Typography
                variant="subtitle2"
                component="h2"
                noWrap
                sx={{
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  color: '#FFFFFF',
                  letterSpacing: '0.01em',
                }}
              >
                {locationLabel}
              </Typography>
            </Box>

            <Typography
              component="div"
              sx={{
                fontSize: { xs: '3rem', sm: '3.5rem' },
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

            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                px: 1.5,
                py: 0.45,
                borderRadius: '999px',
                background: 'rgba(255, 255, 255, 0.07)',
                border: '1px solid rgba(255, 255, 255, 0.14)',
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  color: '#E9D5FF',
                }}
              >
                Feels like {formatTemp(feelsLike, unit)}
              </Typography>
            </Box>
          </Stack>

          {/* Right Side: Glowing Weather Icon Aura Circle + Condition */}
          <Stack
            spacing={1}
            sx={{ flexShrink: 0, textAlign: 'center', alignItems: 'center' }}
          >
            <Box
              sx={{
                width: { xs: 88, sm: 100 },
                height: { xs: 88, sm: 100 },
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
                  color: visuals.isFreezing
                    ? 'rgba(224, 242, 254, 0.94)'
                    : '#E9D5FF',
                  textTransform: 'capitalize',
                  fontWeight: 600,
                  fontSize: '0.92rem',
                  maxWidth: 120,
                }}
              >
                {weather}
              </Typography>
            )}
          </Stack>
        </Box>

        {/* 2x2 Bento Metric Tiles */}
        <Box
          sx={{
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: { xs: 1.5, sm: 2 },
            textAlign: 'left',
          }}
        >
          {bentoMetrics.map((metric) => (
            <Box
              key={metric.label}
              className="bento-metric-tile"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '10px',
                borderRadius: '20px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                padding: '16px 18px',
              }}
            >
              <Stack
                direction="row"
                spacing={1.25}
                sx={{ alignItems: 'center' }}
              >
                <Box
                  sx={{
                    width: 34,
                    height: 34,
                    borderRadius: '10px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: metric.badgeBg,
                    border: metric.badgeBorder,
                    flexShrink: 0,
                  }}
                >
                  {metric.icon}
                </Box>
                <Typography
                  variant="body2"
                  sx={{
                    color: '#E9D5FF',
                    fontWeight: 500,
                    fontSize: '14px',
                  }}
                >
                  {metric.label}
                </Typography>
              </Stack>

              <Typography
                variant="h6"
                component="p"
                sx={{
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: { xs: '1.35rem', sm: '1.55rem' },
                  lineHeight: 1.2,
                  m: 0,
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
