# Weather Forecast — Real-Time Climate & Air Quality Dashboard

[![Production Live](https://img.shields.io/badge/Production-Live-brightgreen)](https://sapphire-iq-1-weather-project.vercel.app/)
![React + Vite](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=white)
![Material UI](https://img.shields.io/badge/UI-Material_UI-007FFF?logo=mui&logoColor=white)
![OpenWeatherMap API](https://img.shields.io/badge/API-OpenWeatherMap-orange)
![Web Speech API](https://img.shields.io/badge/Voice-Web_Speech_API-8B5CF6)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow)

A fast, responsive weather and air quality dashboard built with React, Vite, Material UI, and a multi-API pipeline combining **Open-Meteo** (live weather, hourly forecast, and 0–500 US AQI), **OpenStreetMap Nominatim** (phonetic Indian city/town geocoding fallback), **OpenWeatherMap** (geocoding, Sunrise/Sunset, and fallback), and the browser's **Web Speech API**.

**Live Demo:** [sapphire-iq-1-weather-project.vercel.app](https://sapphire-iq-1-weather-project.vercel.app/)

---

## Problem Statement & Solution

Standard weather apps often feel cluttered on wide screens, fail abruptly with `404` errors on misspelled cities or smaller regional towns, and hide air quality metrics behind secondary screens.
**Weather Forecast** solves this with a balanced 2-column Dark Purple Bento Glassmorphism dashboard that resolves exact GPS coordinates using Indian-English phonetic spell-correction and OpenStreetMap Nominatim fallback before querying Open-Meteo for phone-grade live weather and 0–500 US AQI readings.
It also supports hands-free Web Speech voice search, manageable search history pills, and instant side-by-side city comparisons.

---

## Key Features

### Smart Search & Accessibility
- **Phonetic Spell-Correction & Indian Town Resolution**: Normalizes common Indian-English spelling variations (`ee` → `i`, `oo` → `u`, `z` ↔ `j`/`gh`, dropped medial vowels) paired with Damerau-Levenshtein ranking and a keyless **OpenStreetMap Nominatim** geocoding fallback—resolving typos and smaller towns/villages (e.g., `'samsteepur'` → `'Samastipur, IN'`) with a helpful `"matched from"` banner.
- **Voice City Search (Web Speech API)**: Integrated circular `Mic` button inside the search pill (`window.SpeechRecognition || window.webkitSpeechRecognition`) with a pulsing purple glow, filler-phrase cleanup (e.g., `"weather in"`, `"show weather for"`), and graceful hiding when unsupported.
- **One-Click GPS Geolocation**: Frosted-glass location button powered by `navigator.geolocation.getCurrentPosition()` for instant local weather, forecast, and AQI lookup, with clear browser-settings guidance when location permission is blocked.
- **Manageable Recent Search History (`localStorage`)**: Saves the last 5 searched cities (`weather-app.recent-searches`) as clickable glass pills, featuring an individual `×` delete button on each chip (`e.stopPropagation()` so it removes only that city without triggering a search) and a `"Clear"` all button at the end of the `RECENT` row, synced across search bars.

### Advanced Climate & Air Insights
- **0–500 Live US AQI & PM2.5/PM10 Meter**: Fetches live `us_aqi`, `pm2_5`, and `pm10` directly from the keyless Open-Meteo Air Quality API (with EPA PM2.5 fallback), complete with colour-coded health category badges (`Good` through `Hazardous`) and a 0–500 scale bar.
- **Side-by-Side City Comparison**: Header toggle (`Compare Cities`) opens a responsive `1120px` dual-search comparison view displaying Temperature, Weather Condition + Icon, Humidity, Wind Speed, and 0–500 AQI for City A vs. City B with subtle winner badges (`Cleaner Air`, `Warmer`, `Breezier`).
- **Smart Weather & Air Advisory Banner**: Dynamic translucent banner inside the main Bento card surfacing actionable guidance based on live AQI, temperature, and weather conditions.
- **2×3 Metric Grid, 3-Hour Forecast & Sunrise/Sunset**: Displays Humidity, Wind Speed, Min/Max Temp, Cloudiness (`%`), and Wind Direction (`NW (315°)`) alongside upcoming 3-hour Open-Meteo hourly forecast slots, OpenWeatherMap Sunrise/Sunset times, Surface Pressure (`hPa`), and Visibility (`km`).

### Modern UI & UX
- **Dark Purple Bento Glassmorphism UI**: Responsive `1.15fr 1fr` Bento grid (`max-width: 1120px`) with frosted-glass cards, soft violet borders, and mobile-tuned spacing.
- **Cinematic Animated Sky Wallpapers**: Pure CSS & SVG live weather layers inside the hero card—drifting violet clouds and starlight, rotating sunbeams and motes, diagonal rain with lightning flashes, and drifting snowflakes.
- **°C / °F Unit Switcher**: Instant header pill toggle converting all temperatures across the single-city dashboard, 3-hour forecast strip, and side-by-side comparison cards.
- **Crash-Proof 404 Error Alerts**: Graceful inline Material UI alerts for unrecognized locations, denied mic/location permissions, and network timeouts.

---

## Tech Stack & APIs

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | React 19 + Vite 8 | Fast component-based UI and HMR build tooling |
| **UI Library** | Material UI (`@mui/material`, `@mui/icons-material`) | Accessible `Autocomplete`, switches, chips, alerts, cards, and icons |
| **Styling** | Emotion + Custom CSS (`index.css`, `App.css`) | Dark Purple Bento Glassmorphism, comparison grid, mobile polish & sky animations |
| **Primary Weather & AQI** | **Open-Meteo API** (`forecast` & `air-quality`) | Keyless, high-precision real-time weather, hourly forecast, and live `us_aqi`, `pm2_5`, `pm10` |
| **Geocoding Fallback** | **OpenStreetMap Nominatim API** | Keyless phonetic Indian city, town, and village coordinate resolution |
| **Weather Companion & Fallback** | **OpenWeatherMap API** | Direct Geocoding, Sunrise/Sunset timestamps, GPS city naming, and resilient fallback |
| **Browser APIs** | **Web Speech API**, Geolocation API, `localStorage` | Hands-free voice search, GPS location lookup, and manageable search history |
| **Code Quality** | `oxlint` | Fast static linting with zero-warning verification |

---

## Project Structure

```text
speahire iq/
├── public/
│   └── logo.png                 # App header logo and browser tab favicon
├── src/
│   ├── components/
│   │   ├── WeatherApp.jsx       # Root container (unit switch, Compare Cities mode, Bento grid, alerts)
│   │   ├── SearchBox.jsx        # Pill Autocomplete, Voice Search, GPS & manageable Recent History
│   │   ├── InfoBox.jsx          # Hero Bento card, WeatherScene, Advisory Banner & 2x3 metric tiles
│   │   ├── CompanionPanel.jsx   # Right-column 3-hour forecast strip, AQI card & Sun & Atmosphere card
│   │   └── AirQualityCard.jsx   # 0–500 US AQI gauge, health badge & PM2.5 / PM10 tiles
│   ├── utils/
│   │   ├── weatherApi.js        # Open-Meteo, Nominatim & OpenWeatherMap clients, phonetics & UTC helpers
│   │   ├── airQuality.js        # Live us_aqi resolver, EPA PM2.5 interpolation & AQI category bands
│   │   ├── voiceSearch.js       # SpeechRecognition detection & spoken transcript cleanup
│   │   └── weatherTheme.jsx     # Shared hero temperature gradients & weather icon aura themes
│   ├── App.css                  # Bento layout, glassmorphism, voice pulse, comparison & sky animations
│   ├── App.jsx                  # MUI ThemeProvider, CssBaseline & centered 1120px layout
│   ├── index.css                # Full-screen Dark Purple gradient & base typography
│   └── main.jsx                 # React DOM entry point
├── .env                         # Local API key configuration (ignored by Git)
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

---

## Run Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/sidhinath/sapphire-iq-1-weather-project.git
   cd sapphire-iq-1-weather-project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure your OpenWeatherMap API key**
   Create a `.env` file in the project root (next to `package.json`) and add:
   ```env
   VITE_WEATHER_API_KEY=your_openweathermap_api_key_here
   ```
   > `.env` is listed in `.gitignore` so your API key remains private. For Vercel deployments, add `VITE_WEATHER_API_KEY` under **Project Settings → Environment Variables**.

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Lint and build for production**
   ```bash
   npm run lint
   npm run build
   ```
