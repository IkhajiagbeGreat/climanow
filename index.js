/* =========================================================
   CLIMANOW — WEATHER APP
   Uses Open-Meteo geocoding and forecast APIs.
   No API key is required.
========================================================= */

"use strict";

const $ = (id) => document.getElementById(id);

const els = {
    welcomeScreen: $("welcomeScreen"),
    enterBtn: $("enterBtn"),
    cityInput: $("cityInput"),
    searchBtn: $("searchBtn"),
    locationBtn: $("locationBtn"),
    saveCityBtn: $("saveCityBtn"),
    themeBtn: $("themeBtn"),
    unitBtn: $("unitBtn"),
    suggestions: $("suggestions"),
    cityName: $("cityName"),
    weatherIcon: $("weatherIcon"),
    temperature: $("temperature"),
    condition: $("condition"),
    humidity: $("humidity"),
    wind: $("wind"),
    feelsLike: $("feelsLike"),
    sunrise: $("sunrise"),
    sunset: $("sunset"),
    localTime: $("localTime"),
    localDate: $("localDate"),
    forecast: $("forecast"),
    hourly: $("hourly"),
    favorites: $("favorites"),
    message: $("message"),
    weatherSection: $("weather")
};

const STORAGE_KEYS = {
    entered: "climaNowEntered",
    unit: "climaNowUnit",
    theme: "climaNowTheme",
    favorites: "climaNowFavorites"
};

const API = {
    geocoding: "https://geocoding-api.open-meteo.com/v1/search",
    reverse: "https://geocoding-api.open-meteo.com/v1/reverse",
    forecast: "https://api.open-meteo.com/v1/forecast"
};

let selectedUnit = safeStorageGet(STORAGE_KEYS.unit) === "F" ? "F" : "C";
let currentWeatherData = null;
let currentLocation = null;
let clockInterval = null;
let suggestionTimer = null;
let suggestionRequest = 0;
let activeSuggestionIndex = -1;

/* ------------------------- Safe storage ------------------------- */

function safeStorageGet(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function safeStorageSet(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (error) {
        console.warn("Browser storage is unavailable:", error);
    }
}

function getFavorites() {
    try {
        const saved = JSON.parse(safeStorageGet(STORAGE_KEYS.favorites) || "[]");
        return Array.isArray(saved) ? saved.filter(isValidFavorite) : [];
    } catch {
        return [];
    }
}

function isValidFavorite(city) {
    return city &&
        typeof city.name === "string" &&
        Number.isFinite(Number(city.latitude)) &&
        Number.isFinite(Number(city.longitude));
}

function saveFavorites(list) {
    safeStorageSet(STORAGE_KEYS.favorites, JSON.stringify(list));
}

/* ------------------------- Welcome screen ------------------------- */

function setupWelcomeScreen() {
    if (!els.welcomeScreen || !els.enterBtn) return;

    if (safeStorageGet(STORAGE_KEYS.entered) === "true") {
        els.welcomeScreen.classList.add("hidden");
    }

    els.enterBtn.addEventListener("click", () => {
        safeStorageSet(STORAGE_KEYS.entered, "true");
        els.welcomeScreen.classList.add("hidden");
    });
}

/* ------------------------- Theme and units ------------------------- */

function setupSettings() {
    const savedTheme = safeStorageGet(STORAGE_KEYS.theme);
    const isLight = savedTheme === "light";

    document.body.classList.toggle("light-mode", isLight);

    if (els.themeBtn) {
        els.themeBtn.textContent = isLight ? "🌙" : "☀️";
        els.themeBtn.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");

        els.themeBtn.addEventListener("click", () => {
            const nextLight = !document.body.classList.contains("light-mode");
            document.body.classList.toggle("light-mode", nextLight);
            safeStorageSet(STORAGE_KEYS.theme, nextLight ? "light" : "dark");
            els.themeBtn.textContent = nextLight ? "🌙" : "☀️";
            els.themeBtn.setAttribute("aria-label", nextLight ? "Switch to dark theme" : "Switch to light theme");
        });
    }

    updateUnitButton();

    if (els.unitBtn) {
        els.unitBtn.addEventListener("click", () => {
            selectedUnit = selectedUnit === "C" ? "F" : "C";
            safeStorageSet(STORAGE_KEYS.unit, selectedUnit);
            updateUnitButton();

            if (currentWeatherData) {
                renderCurrentWeather();
                renderHourlyForecast();
                renderDailyForecast();
            }
        });
    }
}

function updateUnitButton() {
    if (!els.unitBtn) return;
    els.unitBtn.textContent = `°${selectedUnit}`;
    els.unitBtn.setAttribute("aria-label", `Temperature unit: Celsius/Fahrenheit. Current unit ${selectedUnit}`);
}

function formatTemperature(value) {
    if (!Number.isFinite(Number(value))) return "--°";
    const celsius = Number(value);
    const output = selectedUnit === "F" ? (celsius * 9 / 5) + 32 : celsius;
    return `${Math.round(output)}°${selectedUnit}`;
}

/* ------------------------- Seasonal decoration ------------------------- */

function setupSeasonalTheme() {
    const isDecember = new Date().getMonth() === 11;
    document.body.classList.toggle("christmas-mode", isDecember);

    const container = $("snowContainer");
    if (!container) return;

    container.replaceChildren();

    if (!isDecember || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < 34; i += 1) {
        const flake = document.createElement("span");
        flake.className = "snowflake";
        flake.textContent = "❄";
        flake.setAttribute("aria-hidden", "true");
        flake.style.left = `${Math.random() * 100}%`;
        flake.style.fontSize = `${7 + Math.random() * 12}px`;
        flake.style.animationDuration = `${9 + Math.random() * 9}s`;
        flake.style.animationDelay = `${-Math.random() * 12}s`;
        flake.style.setProperty("--drift", `${Math.random() * 100 - 50}px`);
        fragment.appendChild(flake);
    }

    container.appendChild(fragment);
}

/* ------------------------- Helpers ------------------------- */

function setMessage(text, type = "info") {
    if (!els.message) return;
    els.message.textContent = text;
    els.message.dataset.state = type;
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function weatherDescription(code) {
    const codeMap = {
        0: ["Clear sky", "☀️"],
        1: ["Mainly clear", "🌤️"],
        2: ["Partly cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Fog", "🌫️"],
        48: ["Depositing rime fog", "🌫️"],
        51: ["Light drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Dense drizzle", "🌧️"],
        56: ["Freezing drizzle", "🌧️"],
        57: ["Heavy freezing drizzle", "🌧️"],
        61: ["Light rain", "🌦️"],
        63: ["Rain", "🌧️"],
        65: ["Heavy rain", "🌧️"],
        66: ["Freezing rain", "🌧️"],
        67: ["Heavy freezing rain", "🌧️"],
        71: ["Light snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy snow", "❄️"],
        77: ["Snow grains", "❄️"],
        80: ["Rain showers", "🌦️"],
        81: ["Rain showers", "🌧️"],
        82: ["Violent rain showers", "⛈️"],
        85: ["Snow showers", "🌨️"],
        86: ["Heavy snow showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with hail", "⛈️"],
        99: ["Severe thunderstorm with hail", "⛈️"]
    };
    return codeMap[Number(code)] || ["Weather unavailable", "🌍"];
}

function formatApiTime(isoTime, includeMinutes = true) {
    if (!isoTime) return "--:--";
    const clock = String(isoTime).split("T")[1] || "";
    const [hours, minutes = "00"] = clock.split(":");
    if (!/^\d{2}$/.test(hours)) return "--:--";

    // Open-Meteo returns local wall-clock times without a timezone offset.
    // Use UTC only as a neutral container so the browser timezone cannot shift them.
    const neutralDate = new Date(Date.UTC(2020, 0, 1, Number(hours), Number(minutes)));
    return new Intl.DateTimeFormat(undefined, {
        timeZone: "UTC",
        hour: "numeric",
        ...(includeMinutes ? { minute: "2-digit" } : {})
    }).format(neutralDate);
}

function formatClockTime(isoTime) {
    return formatApiTime(isoTime, true);
}

function formatHour(isoTime) {
    return formatApiTime(isoTime, false);
}

function formatWeekday(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);
    const neutralDate = new Date(Date.UTC(year, month - 1, day, 12));
    return new Intl.DateTimeFormat(undefined, {
        timeZone: "UTC",
        weekday: "short"
    }).format(neutralDate);
}

async function fetchJson(url) {
    const response = await fetch(url, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Weather service returned ${response.status}.`);
    return response.json();
}

/* ------------------------- Search and suggestions ------------------------- */

function setupSearch() {
    if (!els.searchBtn || !els.cityInput) return;

    els.searchBtn.addEventListener("click", searchCity);

    els.cityInput.addEventListener("keydown", (event) => {
        const items = [...(els.suggestions?.querySelectorAll(".suggestion-item") || [])];

        if (event.key === "Enter") {
            event.preventDefault();
            if (activeSuggestionIndex >= 0 && items[activeSuggestionIndex]) {
                items[activeSuggestionIndex].click();
            } else {
                searchCity();
            }
        } else if (event.key === "ArrowDown" && items.length) {
            event.preventDefault();
            activeSuggestionIndex = Math.min(activeSuggestionIndex + 1, items.length - 1);
            updateActiveSuggestion(items);
        } else if (event.key === "ArrowUp" && items.length) {
            event.preventDefault();
            activeSuggestionIndex = Math.max(activeSuggestionIndex - 1, 0);
            updateActiveSuggestion(items);
        } else if (event.key === "Escape") {
            hideSuggestions();
        }
    });

    els.cityInput.addEventListener("input", () => {
        clearTimeout(suggestionTimer);
        const query = els.cityInput.value.trim();

        if (query.length < 2) {
            hideSuggestions();
            return;
        }

        suggestionTimer = setTimeout(() => loadSuggestions(query), 300);
    });

    document.addEventListener("click", (event) => {
        if (!event.target.closest(".search-container")) hideSuggestions();
    });
}

function updateActiveSuggestion(items) {
    items.forEach((item, index) => {
        const active = index === activeSuggestionIndex;
        item.classList.toggle("active", active);
        item.setAttribute("aria-selected", String(active));
    });
}

function hideSuggestions() {
    if (!els.suggestions) return;
    els.suggestions.innerHTML = "";
    els.suggestions.classList.remove("show");
    activeSuggestionIndex = -1;
}

async function loadSuggestions(query) {
    const requestId = ++suggestionRequest;

    try {
        const url = `${API.geocoding}?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
        const data = await fetchJson(url);
        if (requestId !== suggestionRequest) return;

        const results = data.results || [];
        if (!results.length) {
            hideSuggestions();
            return;
        }

        els.suggestions.innerHTML = "";
        activeSuggestionIndex = -1;

        results.forEach((place) => {
            const item = document.createElement("div");
            item.className = "suggestion-item";
            item.setAttribute("role", "option");
            item.setAttribute("aria-selected", "false");

            const detail = [place.admin1, place.country].filter(Boolean).join(", ");
            item.innerHTML = `
                <span class="suggestion-icon" aria-hidden="true">📍</span>
                <div>
                    <strong>${escapeHtml(place.name)}</strong>
                    <small>${escapeHtml(detail)}</small>
                </div>
            `;

            item.addEventListener("click", () => {
                els.cityInput.value = place.name;
                hideSuggestions();
                loadWeather(place.latitude, place.longitude, place.name, place.country || "");
            });

            els.suggestions.appendChild(item);
        });

        els.suggestions.classList.add("show");
    } catch (error) {
        console.warn("City suggestions could not be loaded:", error);
    }
}

async function searchCity() {
    const query = els.cityInput.value.trim();

    if (!query) {
        setMessage("Enter a city name to search.", "error");
        els.cityInput.focus();
        return;
    }

    hideSuggestions();
    setMessage(`Searching for ${query}…`);

    try {
        const url = `${API.geocoding}?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
        const data = await fetchJson(url);

        if (!data.results?.length) {
            setMessage(`We couldn't find "${query}". Check the spelling or try a nearby city.`, "error");
            return;
        }

        const place = data.results[0];
        await loadWeather(place.latitude, place.longitude, place.name, place.country || "");
    } catch (error) {
        console.error(error);
        setMessage("The location search is temporarily unavailable. Please try again.", "error");
    }
}

/* ------------------------- Weather data ------------------------- */

async function loadWeather(latitude, longitude, name, country = "") {
    setMessage(`Loading weather for ${name}…`);

    const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "weather_code",
            "wind_speed_10m"
        ].join(","),
        hourly: [
            "temperature_2m",
            "relative_humidity_2m",
            "weather_code",
            "precipitation_probability"
        ].join(","),
        daily: [
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "sunrise",
            "sunset",
            "precipitation_probability_max"
        ].join(","),
        timezone: "auto",
        forecast_days: "7"
    });

    try {
        const data = await fetchJson(`${API.forecast}?${params.toString()}`);

        if (!data.current || !data.daily || !data.hourly) {
            throw new Error("The weather service returned incomplete data.");
        }

        currentWeatherData = data;
        currentLocation = {
            latitude: Number(latitude),
            longitude: Number(longitude),
            name: String(name),
            country: String(country || "")
        };

        els.cityName.textContent = [name, country].filter(Boolean).join(", ");
        renderCurrentWeather();
        renderHourlyForecast();
        renderDailyForecast();
        updateSaveButton();
        startLocationClock(data.timezone);

        setMessage(`Weather updated for ${name}.`, "success");

        if (els.weatherSection) {
            els.weatherSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    } catch (error) {
        console.error(error);
        setMessage("We couldn't load weather right now. Please check your connection and try again.", "error");
    }
}

function renderCurrentWeather() {
    if (!currentWeatherData) return;

    const current = currentWeatherData.current;
    const [description, icon] = weatherDescription(current.weather_code);

    els.temperature.textContent = formatTemperature(current.temperature_2m);
    els.humidity.textContent = `${current.relative_humidity_2m ?? "--"}%`;
    els.wind.textContent = `${Math.round(current.wind_speed_10m ?? 0)} km/h`;
    els.feelsLike.textContent = formatTemperature(current.apparent_temperature);
    els.weatherIcon.textContent = icon;
    els.condition.textContent = description;
    els.sunrise.textContent = formatClockTime(currentWeatherData.daily.sunrise?.[0]);
    els.sunset.textContent = formatClockTime(currentWeatherData.daily.sunset?.[0]);
    if (window.updateClimaNowCompanion) {
        window.updateClimaNowCompanion(current.weather_code, current.temperature_2m, description, current.wind_speed_10m);
    }
}

function renderHourlyForecast() {
    if (!els.hourly || !currentWeatherData?.hourly) return;

    const data = currentWeatherData.hourly;
    const timezone = currentWeatherData.timezone;
    const currentTime = currentWeatherData.current.time;
    let startIndex = data.time.indexOf(currentTime);

    if (startIndex < 0) {
        startIndex = data.time.findIndex((time) => time >= currentTime);
        if (startIndex < 0) startIndex = 0;
    }

    const fragment = document.createDocumentFragment();
    els.hourly.replaceChildren();

    const end = Math.min(startIndex + 24, data.time.length);

    for (let i = startIndex; i < end; i += 1) {
        const [description, icon] = weatherDescription(data.weather_code[i]);
        const rain = data.precipitation_probability?.[i];

        const card = document.createElement("article");
        card.className = "hourly-card";
        card.innerHTML = `
            <span class="hour-time">${escapeHtml(formatHour(data.time[i]))}</span>
            <div class="hour-icon" aria-hidden="true">${icon}</div>
            <strong>${formatTemperature(data.temperature_2m[i])}</strong>
            <small>${escapeHtml(description)}</small>
            <small>💧 ${rain == null ? "—" : `${rain}%`}</small>
        `;
        card.title = `${description}${rain == null ? "" : `, ${rain}% precipitation chance`}`;
        fragment.appendChild(card);
    }

    els.hourly.appendChild(fragment);
}

function renderDailyForecast() {
    if (!els.forecast || !currentWeatherData?.daily) return;

    const data = currentWeatherData.daily;
    const timezone = currentWeatherData.timezone;
    const fragment = document.createDocumentFragment();
    els.forecast.replaceChildren();

    for (let i = 0; i < Math.min(7, data.time.length); i += 1) {
        const [description, icon] = weatherDescription(data.weather_code[i]);
        const rain = data.precipitation_probability_max?.[i];

        const card = document.createElement("article");
        card.className = "forecast-card";
        card.innerHTML = `
            <h3>${escapeHtml(i === 0 ? "Today" : formatWeekday(data.time[i]))}</h3>
            <div class="forecast-icon" aria-hidden="true">${icon}</div>
            <p>${escapeHtml(description)}</p>
            <strong>${formatTemperature(data.temperature_2m_max[i])}</strong>
            <span>${formatTemperature(data.temperature_2m_min[i])}</span>
            <small class="rain-chance">💧 ${rain == null ? "—" : `${rain}%`} rain</small>
        `;
        fragment.appendChild(card);
    }

    els.forecast.appendChild(fragment);
}

/* ------------------------- Local time ------------------------- */

function startLocationClock(timezone) {
    if (clockInterval) clearInterval(clockInterval);

    const update = () => {
        try {
            const now = new Date();
            els.localTime.textContent = new Intl.DateTimeFormat(undefined, {
                timeZone: timezone,
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit"
            }).format(now);

            els.localDate.textContent = new Intl.DateTimeFormat(undefined, {
                timeZone: timezone,
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric"
            }).format(now);
        } catch {
            els.localTime.textContent = "--:--:--";
            els.localDate.textContent = "Local time unavailable";
        }
    };

    update();
    clockInterval = setInterval(update, 1000);
}

/* ------------------------- My location ------------------------- */

function setupGeolocation() {
    if (!els.locationBtn) return;

    els.locationBtn.addEventListener("click", () => {
        if (!navigator.geolocation) {
            setMessage("Your browser does not support location services.", "error");
            return;
        }

        setMessage("Requesting your location…");

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                await reverseGeocode(latitude, longitude);
            },
            (error) => {
                const message = error.code === 1
                    ? "Location permission was not granted. You can still search for a city."
                    : "We couldn't get your location. Please try again or search for a city.";
                setMessage(message, "error");
            },
            { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 }
        );
    });
}

async function reverseGeocode(latitude, longitude) {
    try {
        const url = `${API.reverse}?latitude=${latitude}&longitude=${longitude}&language=en&format=json`;
        const data = await fetchJson(url);
        const place = data.results?.[0];

        if (place) {
            els.cityInput.value = place.name;
            await loadWeather(latitude, longitude, place.name, place.country || "");
        } else {
            await loadWeather(latitude, longitude, "Your location", "");
        }
    } catch {
        await loadWeather(latitude, longitude, "Your location", "");
    }
}

/* ------------------------- Favorite cities ------------------------- */

function setupFavorites() {
    renderFavorites();

    if (!els.saveCityBtn) return;

    els.saveCityBtn.addEventListener("click", () => {
        if (!currentLocation) {
            setMessage("Search for a city before saving it.", "error");
            return;
        }

        const list = getFavorites();
        const exists = list.some((city) =>
            Math.abs(Number(city.latitude) - currentLocation.latitude) < 0.0001 &&
            Math.abs(Number(city.longitude) - currentLocation.longitude) < 0.0001
        );

        if (exists) {
            setMessage("This city is already in your favorites.");
            return;
        }

        if (list.length >= 12) {
            setMessage("You can save up to 12 favorite cities. Remove one to add another.", "error");
            return;
        }

        list.push(currentLocation);
        saveFavorites(list);
        renderFavorites();
        updateSaveButton();
        setMessage(`${currentLocation.name} added to your favorites.`, "success");
    });
}

function updateSaveButton() {
    if (!els.saveCityBtn) return;

    const saved = currentLocation && getFavorites().some((city) =>
        Math.abs(Number(city.latitude) - currentLocation.latitude) < 0.0001 &&
        Math.abs(Number(city.longitude) - currentLocation.longitude) < 0.0001
    );

    els.saveCityBtn.textContent = saved ? "★ Saved" : "☆ Save City";
    els.saveCityBtn.setAttribute("aria-pressed", String(Boolean(saved)));
}

function renderFavorites() {
    if (!els.favorites) return;

    const list = getFavorites();
    els.favorites.replaceChildren();

    if (!list.length) {
        const empty = document.createElement("p");
        empty.className = "empty-favorites";
        empty.textContent = "No favorite cities yet.";
        els.favorites.appendChild(empty);
        return;
    }

    list.forEach((city, index) => {
        const card = document.createElement("article");
        card.className = "favorite-card";

        const info = document.createElement("div");
        const title = document.createElement("strong");
        const country = document.createElement("small");
        title.textContent = city.name;
        country.textContent = city.country || "Saved location";
        info.append(title, country);

        const openButton = document.createElement("button");
        openButton.className = "favorite-open";
        openButton.type = "button";
        openButton.textContent = "View";
        openButton.addEventListener("click", () => {
            els.cityInput.value = city.name;
            loadWeather(city.latitude, city.longitude, city.name, city.country || "");
        });

        const removeButton = document.createElement("button");
        removeButton.className = "favorite-delete";
        removeButton.type = "button";
        removeButton.textContent = "×";
        removeButton.setAttribute("aria-label", `Remove ${city.name} from favorites`);
        removeButton.addEventListener("click", () => {
            const updated = getFavorites();
            updated.splice(index, 1);
            saveFavorites(updated);
            renderFavorites();
            updateSaveButton();
            setMessage(`${city.name} removed from favorites.`);
        });

        card.append(info, openButton, removeButton);
        els.favorites.appendChild(card);
    });
}

/* ------------------------- Start app ------------------------- */

function initClimaNow() {
    setupWelcomeScreen();
    setupSettings();
    setupSeasonalTheme();
    setupSearch();
    setupGeolocation();
    setupFavorites();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initClimaNow, { once: true });
} else {
    initClimaNow();
}
