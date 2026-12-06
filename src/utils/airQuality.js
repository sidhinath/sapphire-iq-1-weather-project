export const AQI_MAX = 500;

/**
 * US EPA linear breakpoints for PM2.5 (µg/m³) mapped onto a 0–500 AQI scale.
 * Each band stores its concentration span (`cLow`–`cHigh`) and the matching
 * AQI span (`iLow`–`iHigh`) together with the dashboard colour treatment.
 */
export const AQI_BANDS = [
  {
    cLow: 0,
    cHigh: 12.0,
    iLow: 0,
    iHigh: 50,
    label: 'Good',
    color: '#10B981',
    background: 'rgba(16, 185, 129, 0.16)',
    border: 'rgba(16, 185, 129, 0.44)',
    glow: 'rgba(16, 185, 129, 0.42)',
  },
  {
    cLow: 12.1,
    cHigh: 35.4,
    iLow: 51,
    iHigh: 100,
    label: 'Moderate',
    color: '#FACC15',
    background: 'rgba(250, 204, 21, 0.15)',
    border: 'rgba(250, 204, 21, 0.44)',
    glow: 'rgba(250, 204, 21, 0.4)',
  },
  {
    cLow: 35.5,
    cHigh: 55.4,
    iLow: 101,
    iHigh: 150,
    label: 'Sensitive',
    color: '#FB923C',
    background: 'rgba(251, 146, 60, 0.16)',
    border: 'rgba(251, 146, 60, 0.46)',
    glow: 'rgba(251, 146, 60, 0.44)',
  },
  {
    cLow: 55.5,
    cHigh: 150.4,
    iLow: 151,
    iHigh: 200,
    label: 'Unhealthy',
    color: '#F87171',
    background: 'rgba(248, 113, 113, 0.16)',
    border: 'rgba(248, 113, 113, 0.46)',
    glow: 'rgba(248, 113, 113, 0.44)',
  },
  {
    cLow: 150.5,
    cHigh: 250.4,
    iLow: 201,
    iHigh: 300,
    label: 'Very Unhealthy',
    color: '#E879F9',
    background: 'rgba(232, 121, 249, 0.16)',
    border: 'rgba(232, 121, 249, 0.46)',
    glow: 'rgba(232, 121, 249, 0.44)',
  },
  {
    cLow: 250.5,
    cHigh: 500.4,
    iLow: 301,
    iHigh: 500,
    label: 'Hazardous',
    color: '#EF4444',
    background: 'rgba(239, 68, 68, 0.18)',
    border: 'rgba(239, 68, 68, 0.5)',
    glow: 'rgba(239, 68, 68, 0.48)',
  },
];

/**
 * Multi-stop scale gradient aligned with the AQI band boundaries
 * (0, 50, 100, 150, 200, 300 and 500).
 */
export const AQI_GRADIENT =
  'linear-gradient(90deg, #10B981 0%, #10B981 9%, #FACC15 11%, #FACC15 19%, #FB923C 21%, #FB923C 29%, #F87171 31%, #F87171 39%, #E879F9 41%, #E879F9 59%, #EF4444 61%, #EF4444 100%)';

/**
 * Convert a raw PM2.5 concentration (µg/m³) into an integer US AQI (0–500)
 * using EPA linear interpolation between the configured breakpoints.
 */
export const calculateAQI = (pm25) => {
  if (typeof pm25 !== 'number' || !Number.isFinite(pm25) || pm25 < 0) {
    return null;
  }

  const band =
    AQI_BANDS.find((entry) => pm25 <= entry.cHigh) ??
    AQI_BANDS[AQI_BANDS.length - 1];
  const concentrationSpan = band.cHigh - band.cLow;
  const ratio =
    concentrationSpan > 0 ? (pm25 - band.cLow) / concentrationSpan : 0;
  const aqi = band.iLow + ratio * (band.iHigh - band.iLow);

  return Math.min(AQI_MAX, Math.max(0, Math.round(aqi)));
};

/**
 * Prefer live `us_aqi` directly from Open-Meteo Air Quality when available,
 * falling back to EPA PM2.5 linear interpolation otherwise.
 */
export const resolveAQIScore = (airQuality) => {
  if (
    typeof airQuality?.us_aqi === 'number' &&
    Number.isFinite(airQuality.us_aqi)
  ) {
    return Math.min(AQI_MAX, Math.max(0, Math.round(airQuality.us_aqi)));
  }
  return calculateAQI(airQuality?.pm2_5);
};

/**
 * Look up the colour/label band for a 0–500 AQI value.
 */
export const getAQICategory = (aqi) => {
  if (typeof aqi !== 'number' || !Number.isFinite(aqi)) {
    return null;
  }

  return (
    AQI_BANDS.find((band) => aqi <= band.iHigh) ??
    AQI_BANDS[AQI_BANDS.length - 1]
  );
};
