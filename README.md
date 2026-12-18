# Weather Forecast — Real-Time Climate & Air Quality Dashboard

**Student:** Sidhinath Kumar | **Domain:** Frontend  
**Live link:** https://sapphire-iq-1-weather-project.vercel.app/

## 1. Overview
A fast, responsive weather and air quality dashboard built for everyday users to check real-time weather, hourly forecasts, and 0–500 US AQI levels. It solves cluttered layouts and 404 search failures on misspelled or smaller Indian towns using phonetic spell-correction and a multi-API fallback pipeline.

## 2. Tech stack
React 19, Vite 8, Material UI (`@mui/material`, `@mui/icons-material`), Emotion, Open-Meteo API, OpenStreetMap Nominatim API, OpenWeatherMap API, Web Speech API, Geolocation API, oxlint

## 3. Features
- [x] Real-time weather metrics (Temperature, Humidity, Wind Speed, Min/Max Temp, Cloudiness, Wind Direction, Pressure, Visibility, Sunrise/Sunset)
- [x] 3-hour upcoming forecast strip and 0–500 live US AQI & PM2.5/PM10 meter with health badges
- [x] Phonetic spell-correction and Indian town geocoding fallback via OpenStreetMap Nominatim
- [x] Hands-free Voice City Search (Web Speech API) and one-click GPS Geolocation
- [x] Manageable Recent Search History (`localStorage`) with individual delete and clear-all options
- [x] Side-by-side City Comparison view and instant °C / °F unit switcher
- [x] Responsive Dark Purple Bento Glassmorphism UI with animated sky wallpapers and crash-proof loading/empty/error states

## 4. Screenshots
![Home](screenshots/home.png)

## 5. Getting started
1. `git clone https://github.com/sidhinath/sapphire-iq-1-weather-project.git`
2. `cd sapphire-iq-1-weather-project`
3. `npm install`
4. Copy `.env.example` to `.env` and fill in the values
5. `npm run dev`

## 6. Environment variables
| Name | What it is |
| --- | --- |
| `VITE_WEATHER_API_KEY` | OpenWeatherMap API key used for geocoding, sunrise/sunset timestamps, and weather fallback |

## 7. API reference (Backend and Full Stack)
Not applicable (Frontend-only project using external REST APIs: Open-Meteo, OpenStreetMap Nominatim, and OpenWeatherMap).

## 8. Tests
Run static code verification and production build check:
`npm run lint`
`npm run build`

## 9. Known limitations
- Voice search relies on the browser's native Web Speech API and is hidden on browsers that do not support `SpeechRecognition`.
- Hourly forecast displays upcoming 3-hour intervals for the current day rather than a 7-day daily breakdown. 
