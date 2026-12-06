# Weather Forecast — Real-Time Climate at Your Fingertips

[![Production Live](https://img.shields.io/badge/Production-Live-brightgreen)](https://sapphire-iq-1-weather-project.vercel.app/)
![React Vite](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=white)
![Material UI](https://img.shields.io/badge/UI-Material_UI-007FFF?logo=mui&logoColor=white)
![OpenWeatherMap API](https://img.shields.io/badge/API-OpenWeatherMap-orange)
![Dark Purple Glassmorphism](https://img.shields.io/badge/Design-Dark_Purple_Glassmorphism-6D28D9)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow)

A fast, responsive weather dashboard built with React, Vite, Material UI, and the OpenWeatherMap REST API.
Designed with a frosted Dark Purple Glassmorphism interface, cinematic animated sky scenes, and instant °C / °F conversion.

**Live Demo:** [sapphire-iq-1-weather-project.vercel.app](https://sapphire-iq-1-weather-project.vercel.app/)

---

## Problem Statement & Solution

- **Problem**: Traditional weather apps often fail abruptly with `404` errors on minor city typos, show sunrise/sunset times skewed to the user's browser timezone instead of the searched city, and leave wide desktop viewports feeling sparse or cluttered.
- **Solution**: **Weather Forecast** pairs debounced OpenWeatherMap Geocoding autocomplete with Damerau-Levenshtein fuzzy spell-correction to resolve misspelled cities automatically, uses UTC timezone-offset math (`timeZone: 'UTC'`) for accurate local city times, and presents live conditions alongside companion forecast and atmospheric insights in a balanced 2-column Bento Glass Dashboard.

---

## Key Features

- **2-Column Bento Glass Dashboard**: Equal-height responsive Bento layout (`1.15fr 1fr` on desktop, single-column stack on mobile) featuring a split hero weather card on the left and companion insights cards on the right, with a crisp **Last Updated** timestamp below.
- **Live City Autocomplete with Fuzzy Spell-Correction**: Debounced (`350ms`) Material UI `Autocomplete` (`freeSolo`) powered by OpenWeatherMap's Geocoding API with prefix fallback (`query.slice(0, 4)`) and Damerau-Levenshtein ranking—automatically resolving misspelled queries like `gaziabad`, `nioda`, `banglore`, or `dilli` with a helpful correction banner and graceful `404` alerts when no match exists.
- **One-Click GPS Geolocation**: A compact frosted-glass `MyLocation` button beside the search pill calls `navigator.geolocation.getCurrentPosition()` to instantly load live weather and forecast for the user's exact `lat`/`lon`, with graceful permission-denied, unavailable, and timeout alerts.
- **Persistent Recent Search History**: Automatically saves the last 5 successfully searched cities to `localStorage` (`weather-app.recent-searches`) and renders them as subtle, clickable glass pills below the search bar for one-tap revisits—deduplicated newest-first, with coordinates retained for precise reloads.
- **3-Hour Forecast Strip**: Fetches the 5-day / 3-hour forecast endpoint in parallel with current weather to display the next 4 upcoming time slots (`12 PM`, `3 PM`, `6 PM`, `9 PM`) with condition icons and temperatures.
- **Local Timezone-Adjusted Sunrise & Sunset**: Extracts `sys.sunrise`, `sys.sunset`, `main.pressure`, `visibility`, and `timezone` to render true local city `hh:mm AM/PM` Sunrise and Sunset times alongside atmospheric Pressure (`hPa`) and Visibility (`km`).
- **Cinematic Animated Sky Backgrounds**: Pure CSS & SVG weather layers (`z-index: 0`) inside the main card—drifting violet clouds and twinkling starlight for mist/clouds, rotating sunbeams and floating motes for clear/sunny skies, diagonal glowing rain and lightning flashes for storms, and drifting snowflakes with an icy bottom glow for cold/snowy conditions.
- **°C / °F Unit Switcher**: Sleek header pill `Switch` that instantaneously converts all displayed temperatures across the hero readout, Feels Like pill, Min/Max tiles, and 3-hour forecast strip.

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | React 19 + Vite 8 | Fast component-based UI and HMR build tooling |
| **UI Library** | Material UI (`@mui/material`, `@mui/icons-material`) | Accessible `Autocomplete`, switches, alerts, cards, and weather icons |
| **Styling** | Emotion + Custom CSS (`index.css`, `App.css`) | Dark Purple Glassmorphism surfaces, Bento grid, and animated sky scenes |
| **Weather Data** | OpenWeatherMap REST API | Current weather, 5-day / 3-hour forecast, and Direct Geocoding (`units=metric`) |
| **Code Quality** | `oxlint` | Fast static linting with zero-warning verification |

---

## Project Structure

```text
speahire iq/
├── public/
│   └── logo.png               # App header logo and browser tab favicon
├── src/
│   ├── components/
│   │   ├── WeatherApp.jsx     # Root container (lifted state, °C/°F switch, alerts, 2-col Bento grid)
│   │   ├── SearchBox.jsx      # Frosted-glass pill Autocomplete search, validation & fuzzy fallback
│   │   ├── InfoBox.jsx        # Main Bento weather card, animated WeatherScene & 2x2 metric tiles
│   │   └── CompanionPanel.jsx # Right-column Today's Forecast strip & Sun & Atmosphere card
│   ├── utils/
│   │   └── weatherApi.js      # Weather, forecast, geocoding, Levenshtein & UTC time helpers
│   ├── App.css                # Bento layout, glassmorphism, search pill & sky animation styles
│   ├── App.jsx                # MUI ThemeProvider, CssBaseline & centered layout
│   ├── index.css              # Full-screen Dark Purple Glassmorphism gradient & base typography
│   └── main.jsx               # React DOM entry point
├── .env                       # Local API key configuration (ignored by Git)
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

3. **Set your OpenWeatherMap API key**
   Create a `.env` file in the root directory (at the same level as `package.json`) and add:
   ```env
   VITE_WEATHER_API_KEY=your_openweathermap_api_key_here
   ```
   > `.env` is listed in `.gitignore` so your API key stays private. When deploying to Vercel, add `VITE_WEATHER_API_KEY` under **Project Settings → Environment Variables**.

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Build and lint**
   ```bash
   npm run build
   npm run lint
   ```
