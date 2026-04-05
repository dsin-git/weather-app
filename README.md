# Atmos Forecast – Global Weather App

A beautiful, responsive, and glassmorphism-styled weather application that provides real-time weather information globally. It fetches live data from the free [Open-Meteo API](https://open-meteo.com/).

## Features

- **Global City Search:** Find accurate weather data for any global city equipped with search autocomplete functionalities to help you quickly select the correct location.
- **Current Weather Observations:** See at a glance the current temperature, humidity, wind conditions, and "feels-like" temperature.
- **Responsive Dark Mode UI:** Features a dynamic glowing animated background and a sleek, frosted-glass card aesthetic that works beautifully on any modern device layout.
- **Dynamic Icons:** Responsive mapping of weather conditions to beautiful gradient color styles and icons based on actual conditions (e.g., thunderstorms, rain, snowy layers, sunny days).

## Technologies Built With

- **HTML5:** Semantic HTML layout for seamless search operations and accessible layout configurations.
- **Vanilla CSS:** Custom style properties utilizing the `Outfit` font and a robust animated background setup tailored for `glassmorphism` aesthetics (`backdrop-filter`).
- **Vanilla JavaScript:** Fetches real-time JSON payloads using pure `fetch` requests asynchronously from the API with implemented `debounce` timeout to reduce the API load.

## Local Setup

Since this is a client-side architecture using standard web technologies, there's no complex build process natively required. 

1. **Clone the repository**
```bash
git clone https://github.com/dsin-git/weather-app.git
```

2. **Serve locally**
You can launch this locally by spinning up an HTTP server or simply accessing the `index.html` file using your web browser. Or start a mini dev server:
```bash
python3 -m http.server 8000
```
Then visit `http://localhost:8000`

## API Reference

The app references the following Open-Meteo Endpoints:
- Geocoding API: `https://geocoding-api.open-meteo.com/v1/search`
- Weather API: `https://api.open-meteo.com/v1/forecast`

---
*Created as part of an Advanced Agentic Coding demonstration.*
