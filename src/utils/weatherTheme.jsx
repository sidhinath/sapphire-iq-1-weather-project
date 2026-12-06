import AcUnitIcon from '@mui/icons-material/AcUnit';
import CloudIcon from '@mui/icons-material/Cloud';
import ThunderstormIcon from '@mui/icons-material/Thunderstorm';
import UmbrellaIcon from '@mui/icons-material/Umbrella';
import WbSunnyIcon from '@mui/icons-material/WbSunny';

export const getHeroTempStyle = (celsius) => {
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

export const resolveSceneType = ({ temp, weather, weatherMain }) => {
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

export const getWeatherTheme = ({ temp, weather, weatherMain }) => {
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
