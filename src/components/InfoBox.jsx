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

const getWeatherTheme = ({ temp, weather, weatherMain }) => {
  const conditionText = `${weatherMain ?? ''} ${weather ?? ''}`.toLowerCase();
  const isFreezing = typeof temp === 'number' && !Number.isNaN(temp) && temp <= 0;
  const isSnow = /snow|ice|sleet|blizzard|freezing/.test(conditionText);
  const isThunder = /thunder|storm|lightning/.test(conditionText);
  const isRain = /rain|drizzle|shower/.test(conditionText);
  const isSunny = /clear|sun/.test(conditionText);

  const baseIconSx = {
    fontSize: { xs: 60, sm: 76 },
    flexShrink: 0,
  };

  if (isFreezing) {
    return {
      isFreezing: true,
      icon: (
        <AcUnitIcon
          sx={{
            ...baseIconSx,
            color: '#BAE6FD',
            filter: 'drop-shadow(0 0 18px rgba(56, 189, 248, 0.8))',
          }}
        />
      ),
      cardBackground:
        'linear-gradient(135deg, rgba(186, 230, 253, 0.2) 0%, rgba(56, 189, 248, 0.12) 50%, rgba(255, 255, 255, 0.16) 100%)',
      cardBlur: 'blur(22px)',
      cardBorder: '1px solid rgba(186, 230, 253, 0.55)',
      cardShadow:
        '0 14px 48px rgba(56, 189, 248, 0.32), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
      miniCardBackground: 'rgba(186, 230, 253, 0.1)',
      miniCardBorder: '1px solid rgba(186, 230, 253, 0.32)',
    };
  }

  if (isThunder) {
    return {
      isFreezing: false,
      icon: (
        <ThunderstormIcon
          sx={{
            ...baseIconSx,
            color: '#FACC15',
            filter: 'drop-shadow(0 0 18px rgba(192, 132, 252, 0.85))',
          }}
        />
      ),
      cardBackground: 'rgba(255, 255, 255, 0.08)',
      cardBlur: 'blur(16px)',
      cardBorder: '1px solid rgba(192, 132, 252, 0.45)',
      cardShadow:
        '0 12px 44px rgba(147, 51, 234, 0.42), 0 0 30px rgba(250, 204, 21, 0.16)',
      miniCardBackground: 'rgba(255, 255, 255, 0.06)',
      miniCardBorder: '1px solid rgba(192, 132, 252, 0.24)',
    };
  }

  if (isSnow) {
    return {
      isFreezing: false,
      icon: (
        <AcUnitIcon
          sx={{
            ...baseIconSx,
            color: '#7DD3FC',
            filter: 'drop-shadow(0 0 16px rgba(56, 189, 248, 0.7))',
          }}
        />
      ),
      cardBackground: 'rgba(255, 255, 255, 0.08)',
      cardBlur: 'blur(16px)',
      cardBorder: '1px solid rgba(125, 211, 252, 0.4)',
      cardShadow: '0 12px 44px rgba(56, 189, 248, 0.26)',
      miniCardBackground: 'rgba(255, 255, 255, 0.06)',
      miniCardBorder: '1px solid rgba(255, 255, 255, 0.14)',
    };
  }

  if (isRain) {
    return {
      isFreezing: false,
      icon: (
        <UmbrellaIcon
          sx={{
            ...baseIconSx,
            color: '#60A5FA',
            filter: 'drop-shadow(0 0 16px rgba(96, 165, 250, 0.65))',
          }}
        />
      ),
      cardBackground: 'rgba(255, 255, 255, 0.08)',
      cardBlur: 'blur(16px)',
      cardBorder: '1px solid rgba(96, 165, 250, 0.35)',
      cardShadow: '0 12px 44px rgba(59, 130, 246, 0.28)',
      miniCardBackground: 'rgba(255, 255, 255, 0.06)',
      miniCardBorder: '1px solid rgba(255, 255, 255, 0.14)',
    };
  }

  if (isSunny || (typeof temp === 'number' && temp > 30)) {
    const isHot = typeof temp === 'number' && temp > 30;
    return {
      isFreezing: false,
      icon: (
        <WbSunnyIcon
          sx={{
            ...baseIconSx,
            color: isHot ? '#FF6B6B' : '#FBBF24',
            filter: isHot
              ? 'drop-shadow(0 0 18px rgba(255, 107, 107, 0.7))'
              : 'drop-shadow(0 0 18px rgba(251, 191, 36, 0.65))',
          }}
        />
      ),
      cardBackground: 'rgba(255, 255, 255, 0.08)',
      cardBlur: 'blur(16px)',
      cardBorder: isHot
        ? '1px solid rgba(255, 107, 107, 0.38)'
        : '1px solid rgba(251, 191, 36, 0.35)',
      cardShadow: isHot
        ? '0 12px 44px rgba(255, 107, 107, 0.26), 0 0 28px rgba(251, 146, 60, 0.14)'
        : '0 12px 44px rgba(251, 191, 36, 0.22)',
      miniCardBackground: 'rgba(255, 255, 255, 0.06)',
      miniCardBorder: '1px solid rgba(255, 255, 255, 0.14)',
    };
  }

  const isChilly = typeof temp === 'number' && temp < 10;
  return {
    isFreezing: false,
    icon: (
      <CloudIcon
        sx={{
          ...baseIconSx,
          color: isChilly ? '#7DD3FC' : '#E9D5FF',
          filter: isChilly
            ? 'drop-shadow(0 0 14px rgba(56, 189, 248, 0.55))'
            : 'drop-shadow(0 0 14px rgba(192, 132, 252, 0.5))',
        }}
      />
    ),
    cardBackground: 'rgba(255, 255, 255, 0.08)',
    cardBlur: 'blur(16px)',
    cardBorder: isChilly
      ? '1px solid rgba(56, 189, 248, 0.35)'
      : '1px solid rgba(216, 180, 254, 0.25)',
    cardShadow: isChilly
      ? '0 12px 42px rgba(56, 189, 248, 0.22)'
      : '0 12px 40px rgba(139, 92, 246, 0.25)',
    miniCardBackground: 'rgba(255, 255, 255, 0.06)',
    miniCardBorder: '1px solid rgba(255, 255, 255, 0.14)',
  };
};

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
        width: '100%',
        p: { xs: 3, sm: 4 },
        borderRadius: '24px',
        background: visuals.cardBackground,
        backdropFilter: visuals.cardBlur,
        WebkitBackdropFilter: visuals.cardBlur,
        border: visuals.cardBorder,
        boxShadow: visuals.cardShadow,
        color: '#ffffff',
        textAlign: 'left',
        transition:
          'background 0.4s ease, border-color 0.4s ease, box-shadow 0.4s ease',
      }}
    >
      <Stack spacing={3} alignItems="center">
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
                  ? 'rgba(224, 242, 254, 0.92)'
                  : 'rgba(233, 213, 255, 0.88)',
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
          }}
        >
          {metrics.map((metric) => (
            <Box
              key={metric.label}
              sx={{
                p: 2.25,
                borderRadius: '16px',
                background: visuals.miniCardBackground,
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                border: visuals.miniCardBorder,
              }}
            >
              <Stack direction="row" alignItems="center" spacing={1} mb={0.75}>
                {metric.icon}
                <Typography
                  variant="body2"
                  sx={{
                    color: visuals.isFreezing
                      ? 'rgba(224, 242, 254, 0.88)'
                      : 'rgba(233, 213, 255, 0.85)',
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
