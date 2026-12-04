# SpeaHire IQ — React Weather Application

A modern, responsive weather dashboard built with **React**, **Vite**, **Material UI**, and the **OpenWeatherMap REST API**, styled in a **Dark Purple Glassmorphism UI** with frosted-glass surfaces, dynamic condition-aware glows, and instant °C/°F unit conversion.

---

## Key Features

- **Real-Time City Weather Search**: Fetches live weather metrics (`city`, `country`, `temp`, `tempMin`, `tempMax`, `humidity`, `feelsLike`, `weather`, and `windSpeed`) from the OpenWeatherMap REST API, and loads a default city (`New Delhi`) automatically on mount.
- **Controlled Search & Form Validation**: Translucent frosted-glass pill `SearchBox` bound to React state with `event.preventDefault()`, whitespace-only submission blocking, and inline helper-text validation for inputs shorter than 2 characters.
- **°C / °F Unit Toggle**: Sleek Material UI `Switch` pill in the header that dynamically converts all displayed temperatures (hero temperature, Feels Like, and Min/Max) between Celsius (`°C`) and Fahrenheit (`°F`).
- **Dynamic Weather Icons & Frost Theme**:
  - Condition-matched Material UI icons (`WbSunny`, `AcUnit`, `Thunderstorm`, `Umbrella`, `Cloud`) with subtle card glow effects.
  - Hero temperature highlights in warm coral-red (`#FF6B6B`) above `30°C` and icy cyan-blue (`#38BDF8`) below `10°C`.
  - Dedicated **icy/frost glass theme** when temperatures drop to `0°C` or below.
- **Graceful Error Alerts**: Styled Material UI `Alert` banner for `404 City Not Found` and network/API errors so invalid queries never crash the app.
- **Responsive Glassmorphic Layout & Timestamp**: Built with CSS Grid and Material UI `Stack`/`Container` for mobile and desktop viewports, paired with a high-contrast **Last Updated** timestamp that refreshes on every update.

---

## Tech Stack

- **Frontend**: React 19, Vite 8
- **UI & Styling**: Material UI (`@mui/material`, `@mui/icons-material`), Emotion (`@emotion/react`, `@emotion/styled`), custom CSS (`index.css`, `App.css`)
- **Data Source**: [OpenWeatherMap Current Weather REST API](https://openweathermap.org/api)
- **Linting**: `oxlint`

---

## Local Setup & Installation

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended) and `npm`
- A free API key from [OpenWeatherMap](https://openweathermap.org/)

### Steps

1. **Clone or open the project directory**
   ```bash
   cd "speahire iq"
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```
   *(If setting up Material UI from scratch, the required packages are installed via `npm install @mui/material @emotion/react @emotion/styled @mui/icons-material`.)*

3. **Configure your environment variable**
   Create or open the `.env` file in the project root (at the same level as `package.json`) and add your OpenWeatherMap API key:
   ```env
   VITE_WEATHER_API_KEY=your_api_key_here
   ```
   > `.env` is listed in `.gitignore` so your API key remains private.

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Build or lint for production**
   ```bash
   npm run build
   npm run lint
   ```

---

## Project Folder Structure

```text
speahire iq/
├── public/
├── src/
│   ├── components/
│   │   ├── WeatherApp.jsx   # Root weather container (lifted state, default fetch, °C/°F toggle, alerts, timestamp)
│   │   ├── SearchBox.jsx    # Controlled frosted-glass pill search bar & validation
│   │   └── InfoBox.jsx      # Presentational glassmorphism weather card, dynamic icons & frost theme
│   ├── utils/
│   │   └── weatherApi.js    # Async OpenWeatherMap fetch helper & response parser
│   ├── App.css              # Pill toggle and timestamp styling
│   ├── App.jsx              # MUI ThemeProvider, CssBaseline & centered layout
│   ├── index.css            # Full-screen Dark Purple Glassmorphism gradient & typography
│   └── main.jsx             # React entry point
├── .env                     # Local environment variables (VITE_WEATHER_API_KEY)
├── .gitignore
├── index.html
├── package.json
├── README.md
└── vite.config.js
```
