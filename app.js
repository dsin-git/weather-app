document.addEventListener('DOMContentLoaded', () => {
    const cityInput = document.getElementById('city-input');
    const searchBtn = document.getElementById('search-btn');
    const searchResults = document.getElementById('search-results');
    const weatherDisplay = document.getElementById('weather-display');
    const loader = document.getElementById('loader');
    const errorMessage = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');

    let debounceTimer;

    // Event Listeners
    cityInput.addEventListener('input', (e) => {
        clearTimeout(debounceTimer);
        const query = e.target.value.trim();
        
        if (query.length < 2) {
            searchResults.classList.add('hidden');
            return;
        }

        debounceTimer = setTimeout(() => {
            searchCities(query);
        }, 500);
    });

    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const firstResult = searchResults.querySelector('li');
            if (firstResult) {
                firstResult.click();
            } else {
                searchCities(cityInput.value.trim(), true);
            }
        }
    });

    searchBtn.addEventListener('click', () => {
        searchCities(cityInput.value.trim(), true);
    });

    // Close search results when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-section')) {
            searchResults.classList.add('hidden');
        }
    });

    async function searchCities(query, autoSelectFirst = false) {
        if (!query) return;

        try {
            const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
            const data = await response.json();

            if (!data.results || data.results.length === 0) {
                if (autoSelectFirst) {
                    showError('City not found. Please try a different name.');
                } else {
                    searchResults.innerHTML = '<li class="text-center" style="color: var(--text-muted); padding: 1rem;">No cities found</li>';
                    searchResults.classList.remove('hidden');
                }
                return;
            }

            if (autoSelectFirst) {
                searchResults.classList.add('hidden');
                getWeather(data.results[0]);
                return;
            }

            renderSearchResults(data.results);
        } catch (error) {
            console.error('Error fetching cities:', error);
            showError('Failed to search for cities. Please try again later.');
        }
    }

    function renderSearchResults(results) {
        searchResults.innerHTML = '';
        
        results.forEach(city => {
            const li = document.createElement('li');
            const region = city.admin1 ? `${city.admin1}, ` : '';
            
            li.innerHTML = `
                <span class="res-name">${city.name}</span>
                <span class="res-country">${region}${city.country}</span>
            `;
            
            li.addEventListener('click', () => {
                cityInput.value = city.name;
                searchResults.classList.add('hidden');
                getWeather(city);
            });
            
            searchResults.appendChild(li);
        });
        
        searchResults.classList.remove('hidden');
    }

    async function getWeather(city) {
        hideError();
        weatherDisplay.classList.add('hidden');
        loader.classList.remove('hidden');

        try {
            const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`);
            const data = await response.json();

            updateWeatherUI(city, data.current);
            
            loader.classList.add('hidden');
            weatherDisplay.classList.remove('hidden');
        } catch (error) {
            console.error('Error fetching weather:', error);
            loader.classList.add('hidden');
            showError('Failed to retrieve weather data.');
        }
    }

    function updateWeatherUI(city, current) {
        // Location Info
        document.getElementById('location-name').textContent = `${city.name}, ${city.country}`;
        
        // Date
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('current-date').textContent = new Date().toLocaleDateString('en-US', options);

        // Core Weather Data
        document.getElementById('temperature').textContent = Math.round(current.temperature_2m);
        document.getElementById('feels-like').textContent = Math.round(current.apparent_temperature);
        document.getElementById('humidity').textContent = current.relative_humidity_2m;
        document.getElementById('wind-speed').textContent = current.wind_speed_10m;

        // Weather Icon and Condition
        const weatherInfo = getWeatherInfo(current.weather_code, current.is_day);
        
        const iconElement = document.getElementById('weather-icon');
        iconElement.className = `fa-solid ${weatherInfo.icon}`;
        
        // Dynamic icon color based on day/time and condition
        if (weatherInfo.icon.includes('sun')) {
            iconElement.style.background = 'linear-gradient(135deg, #fcd34d, #f59e0b)';
        } else if (weatherInfo.icon.includes('moon')) {
            iconElement.style.background = 'linear-gradient(135deg, #cbd5e1, #64748b)';
        } else if (weatherInfo.icon.includes('rain') || weatherInfo.icon.includes('bolt')) {
            iconElement.style.background = 'linear-gradient(135deg, #93c5fd, #3b82f6)';
        } else if (weatherInfo.icon.includes('snowflake')) {
            iconElement.style.background = 'linear-gradient(135deg, #e0f2fe, #bae6fd)';
        } else {
            iconElement.style.background = 'linear-gradient(135deg, #e2e8f0, #94a3b8)';
        }
        iconElement.style.webkitBackgroundClip = 'text';

        document.getElementById('weather-condition').textContent = weatherInfo.description;
    }

    function getWeatherInfo(code, isDay) {
        const icons = {
            clear: isDay ? 'fa-sun' : 'fa-moon',
            partlyCloudy: isDay ? 'fa-cloud-sun' : 'fa-cloud-moon',
            cloudy: 'fa-cloud',
            fog: 'fa-smog',
            drizzle: 'fa-cloud-rain',
            rain: 'fa-cloud-showers-heavy',
            snow: 'fa-snowflake',
            thunderstorm: 'fa-cloud-bolt'
        };

        let icon = icons.clear;
        let description = 'Clear Sky';

        if (code === 0) {
            icon = icons.clear;
            description = 'Clear';
        } else if (code >= 1 && code <= 3) {
            icon = code === 3 ? icons.cloudy : icons.partlyCloudy;
            description = code === 3 ? 'Overcast' : 'Partly Cloudy';
        } else if (code === 45 || code === 48) {
            icon = icons.fog;
            description = 'Foggy';
        } else if (code >= 51 && code <= 57) {
            icon = icons.drizzle;
            description = 'Drizzle';
        } else if (code >= 61 && code <= 67) {
            icon = icons.rain;
            description = 'Rain';
        } else if (code >= 71 && code <= 77) {
            icon = icons.snow;
            description = 'Snow';
        } else if (code >= 80 && code <= 82) {
            icon = icons.rain;
            description = 'Rain Showers';
        } else if (code >= 85 && code <= 86) {
            icon = icons.snow;
            description = 'Snow Showers';
        } else if (code >= 95 && code <= 99) {
            icon = icons.thunderstorm;
            description = 'Thunderstorm';
        }

        return { icon, description };
    }

    function showError(message) {
        errorText.textContent = message;
        errorMessage.classList.remove('hidden');
    }

    function hideError() {
        errorMessage.classList.add('hidden');
    }
});
