# Weather Forecast — Real-Time Climate & Air Quality Dashboard

[![Production Live](https://img.shields.io/badge/Production-Live-brightgreen)](https://sapphire-iq-1-weather-project.vercel.app/)
![React + Vite](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=white)
![Material UI](https://img.shields.io/badge/UI-Material_UI-007FFF?logo=mui&logoColor=white)
![OpenWeatherMap API](https://img.shields.io/badge/API-OpenWeatherMap-orange)
![Web Speech API](https://img.shields.io/badge/Voice-Web_Speech_API-8B5CF6)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow)

A fast, responsive weather and air quality dashboard built with React, Vite, Material UI, and the OpenWeatherMap REST APIs, featuring hands-free voice search and side-by-side city comparisons.

**Live Demo:** [sapphire-iq-1-weather-project.vercel.app](https://sapphire-iq-1-weather-project.vercel.app/)

---

## Problem Statement & Solution

Standard weather apps often feel visually cluttered on wide screens, break abruptly with `404` errors on minor city typos, and hide critical air quality context behind nested menus.
**Weather Forecast** solves this with a balanced 2-column Dark Purple Bento Glassmorphism dashboard that pairs Damerau-Levenshtein fuzzy spell-correction with hands-free Web Speech voice search.
Alongside live conditions and timezone-accurate forecasts, it computes a real-time 0–500 US AQI score from PM2.5 data and supports instant side-by-side city comparisons.

---

## Key Features

### Smart Search & Accessibility
- **Hands-Free Voice City Search (Web Speech API)**: Integrated circular `Mic` button inside the search pill (`window.SpeechRecognition || window.webkitSpeechRecognition`) with a pulsing purple listening state, automatic filler-phrase cleanup (e.g., `"weather in"`, `"show weather for"`), and graceful fallback when unsupported.
- **Live Autocomplete with Fuzzy Spell-Correction**: Debounced (`350ms`) Material UI `Autocomplete` backed by OpenWeatherMap Direct Geocoding and Damerau-Levenshtein ranking—automatically resolving misspelled queries (e.g., `gaziabad`, `nioda`, `banglore`) with a helpful correction notice.
- **One-Click GPS Geolocation**: Dedicated frosted-glass location button powered by `navigator.geolocation.getCurrentPosition()` to load live local weather, forecast, and air quality from exact coordinates.
- **Persistent Recent Search History (`localStorage`)**: Saves the last 5 searched locations (`weather-app.recent-searches`) as clickable glass pills, synced across single-city and comparison search bars.

### Advanced Climate & Air Insights
- **0–500 Live AQI Calculator**: Converts real-time OpenWeatherMap PM2.5 concentrations into an EPA-interpolated 0–500 US AQI score with colour-coded health category badges (`Good` through `Hazardous`), a gradient scale bar, and PM2.5 / PM10 pollutant breakdown tiles.
- **Side-by-Side City Comparison Mode**: Header toggle (`Compare Cities`) switches cleanly into a dual-search `1120px` comparison view displaying Temperature, Weather Condition + Icon, Humidity, Wind Speed, and 0–500 AQI for City A vs. City B with subtle winner badges (`Cleaner Air`, `Warmer`, `Breezier`).
- **3-Hour Forecast Strip**: Fetches the 5-day / 3-hour forecast in parallel with current weather to show the next 4 upcoming intervals with condition icons and temperatures.
- **Timezone-Adjusted Sunrise & Sunset**: Uses UTC offset math (`timeZone: 'UTC'`) to render each city's true local `hh:mm AM/PM` Sunrise and Sunset times alongside atmospheric Pressure (`hPa`) and Visibility (`km`).

### Modern UI & UX
- **Dark Purple Bento Glassmorphism UI**: Responsive `1.15fr 1fr` Bento grid (`max-width: 1120px`) crafted with translucent frosted-glass cards, soft violet borders, and crisp typography.
- **Cinematic Animated Sky Wallpapers**: Pure CSS & SVG live weather scenes inside the hero card—drifting violet clouds and starlight, rotating sunbeams and floating motes, diagonal rain with lightning flashes, and drifting snow with an icy glow.
- **°C / °F Unit Switcher**: Instant header pill toggle converting temperatures across the single-city dashboard, forecast strip, and side-by-side comparison cards.
- **Crash-Proof 404 Error Alerts**: Graceful inline Material UI alerts for unrecognized cities, network timeouts, denied mic/location permissions, and missing data.

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | React 19 + Vite 8 | Fast component-based UI and HMR build tooling |
| **UI Library** | Material UI (`@mui/material`, `@mui/icons-material`) | Accessible `Autocomplete`, switches, alerts, cards, and weather/mic icons |
| **Styling** | Emotion + Custom CSS (`index.css`, `App.css`) | Dark Purple Bento Glassmorphism, comparison grid, and animated sky scenes |
| **Weather & AQI Data** | OpenWeatherMap REST APIs | Current weather, 5-day / 3-hour forecast, Direct Geocoding, and Air Pollution API |
| **Browser APIs** | Web Speech API, Geolocation API, `localStorage` | Hands-free voice search, one-click GPS lookup, and persistent search history |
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
│   │   ├── SearchBox.jsx        # Pill Autocomplete search, Web Speech voice search, GPS & recent history
│   │   ├── InfoBox.jsx          # Main Bento weather card, animated WeatherScene & 2x2 metric tiles
│   │   ├── CompanionPanel.jsx   # Right-column 3-hour forecast strip, AQI card & Sun & Atmosphere card
│   │   └── AirQualityCard.jsx   # 0–500 US AQI gauge, health badge & PM2.5 / PM10 tiles
│   ├── utils/
│   │   ├── weatherApi.js        # Weather, forecast, air pollution, geocoding, Levenshtein & UTC helpers
│   │   ├── airQuality.js        # EPA PM2.5 → 0–500 US AQI linear interpolation & category bands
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
