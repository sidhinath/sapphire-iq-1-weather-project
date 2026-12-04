# Weather Forecast — Real-Time Climate at Your Fingertips

[![Production Live](https://img.shields.io/badge/Production-Live-brightgreen)](https://sapphire-iq-1-weather-project.vercel.app/)
![React Vite](https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=white)
![Material UI](https://img.shields.io/badge/UI-Material_UI-007FFF?logo=mui&logoColor=white)
![OpenWeatherMap API](https://img.shields.io/badge/API-OpenWeatherMap-orange)
![Dark Purple Glassmorphism](https://img.shields.io/badge/Design-Dark_Purple_Glassmorphism-6D28D9)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow)

A fast, responsive weather dashboard built with React, Vite, Material UI, and the OpenWeatherMap REST API.
Designed with a frosted Dark Purple Glassmorphism interface, dynamic condition-based glows, and instant °C / °F conversion.

**Live Demo:** [sapphire-iq-1-weather-project.vercel.app](https://sapphire-iq-1-weather-project.vercel.app/)

---

## Key Features

- **Real-Time City Weather Search**: Queries OpenWeatherMap for live temperature, feels-like, min/max temperatures, humidity, wind speed, and weather conditions, automatically loading **New Delhi** on mount.
- **Controlled Input & Validation**: Frosted-glass pill search bar bound to React `useState` with `event.preventDefault()`, whitespace-only blocking, and inline helper text for city names shorter than 2 characters.
- **°C / °F Unit Toggle**: Compact header pill `Switch` that instantaneously converts hero, Feels Like, and Min/Max temperatures between Celsius and Fahrenheit.
- **Dynamic Icons & Frost Theme**: Displays condition-matched Material UI icons (`WbSunny`, `AcUnit`, `Thunderstorm`, `Umbrella`, `Cloud`) with subtle card glow effects—including a dedicated icy frost glass theme when `temp <= 0°C`, coral-red highlights above `30°C`, and icy cyan below `10°C`.
- **404 & Network Error Alerts**: Dismissible glassmorphic Material UI `Alert` banner for `404 City Not Found` and API/network errors so invalid searches never crash the app.
- **Lifting State Up Architecture**: Centralizes weather state, `updateInfo` callback, and the **Last Updated** timestamp inside `WeatherApp.jsx` for clean unidirectional data flow.

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Framework** | React 19 + Vite 8 | Fast component-based UI and HMR build tooling |
| **UI Library** | Material UI (`@mui/material`, `@mui/icons-material`) | Accessible inputs, switches, alerts, cards, and weather icons |
| **Styling** | Emotion + Custom CSS (`index.css`, `App.css`) | Dark Purple Glassmorphism surfaces, backdrop blur, and responsive grid |
| **Weather Data** | OpenWeatherMap REST API | Real-time global weather metrics (`units=metric`) |
| **Code Quality** | `oxlint` | Fast static linting with zero-warning verification |

---

## Project Structure

```text
speahire iq/
├── public/
├── src/
│   ├── components/
│   │   ├── WeatherApp.jsx   # Root weather container (lifted state, °C/°F switch, alerts, timestamp)
│   │   ├── SearchBox.jsx    # Controlled frosted-glass pill search bar & input validation
│   │   └── InfoBox.jsx      # Presentational weather card, dynamic icons & frost theme
│   ├── utils/
│   │   └── weatherApi.js    # Async fetch() helper & structured OpenWeatherMap parser
│   ├── App.css              # Compact pill toggle and timestamp styles
│   ├── App.jsx              # MUI ThemeProvider, CssBaseline & centered layout
│   ├── index.css            # Full-screen Dark Purple Glassmorphism gradient & base typography
│   └── main.jsx             # React DOM entry point
├── .env                     # Local API key configuration (ignored by Git)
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
