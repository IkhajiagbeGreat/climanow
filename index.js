// =================================
// CLIMANOW
// MAIN JAVASCRIPT
// =================================


// =================================
 // WELCOME SCREEN + PERSONAL GREETING
 // =================================
 const welcomeScreen = document.getElementById("welcomeScreen");
 const enterBtn = document.getElementById("enterBtn");
 const visitorNameInput = document.getElementById("visitorName");
 const welcomeNameError = document.getElementById("welcomeNameError");
 const personalGreeting = document.getElementById("personalGreeting");
 const savedVisitorName = (() => {
     try { return localStorage.getItem("climaNowVisitorName") || ""; }
     catch (_) { return ""; }
 })();

 function setPersonalGreeting(name) {
     const cleanName = String(name || "").trim().slice(0, 24);
     if (personalGreeting) {
         personalGreeting.textContent = cleanName
             ? `HELLO, ${cleanName.toLocaleUpperCase()} — LIVE WEATHER INFORMATION`
             : "LIVE WEATHER INFORMATION";
     }
 }

 function checkWelcomeScreen() {
     let entered = false;
     try { entered = localStorage.getItem("climaNowEntered") === "true"; }
     catch (_) {}
     if (savedVisitorName && visitorNameInput) visitorNameInput.value = savedVisitorName;
     setPersonalGreeting(savedVisitorName);
     if (entered && savedVisitorName) welcomeScreen?.classList.add("hidden");
 }

 checkWelcomeScreen();

 enterBtn?.addEventListener("click", function () {
     const name = visitorNameInput?.value.trim() || "";
     if (!name) {
         if (welcomeNameError) welcomeNameError.textContent = "Please enter your name to continue.";
         visitorNameInput?.focus();
         return;
     }
     if (name.length > 24) return;
     try {
         localStorage.setItem("climaNowVisitorName", name);
         localStorage.setItem("climaNowEntered", "true");
     } catch (_) {}
     setPersonalGreeting(name);
     welcomeScreen?.classList.add("hidden");
 });

 visitorNameInput?.addEventListener("keydown", event => {
     if (event.key === "Enter") enterBtn?.click();
 });
 visitorNameInput?.addEventListener("input", () => {
     if (welcomeNameError) welcomeNameError.textContent = "";
 });

 // =================================
// ELEMENTS
// =================================

const cityInput =
    document.getElementById("cityInput");

const searchBtn =
    document.getElementById("searchBtn");

const locationBtn =
    document.getElementById("locationBtn");

const saveCityBtn =
    document.getElementById("saveCityBtn");

const themeBtn =
    document.getElementById("themeBtn");

const unitBtn =
    document.getElementById("unitBtn");

const suggestions =
    document.getElementById("suggestions");

const cityName =
    document.getElementById("cityName");

const weatherIcon =
    document.getElementById("weatherIcon");

const temperature =
    document.getElementById("temperature");

const condition =
    document.getElementById("condition");

const humidity =
    document.getElementById("humidity");

const wind =
    document.getElementById("wind");

const feelsLike =
    document.getElementById("feelsLike");

const sunrise =
    document.getElementById("sunrise");

const sunset =
    document.getElementById("sunset");

const localTime =
    document.getElementById("localTime");

const localDate =
    document.getElementById("localDate");

const forecast =
    document.getElementById("forecast");

const hourly =
    document.getElementById("hourly");

const favorites =
    document.getElementById("favorites");

const message =
    document.getElementById("message");


// =================================
// SETTINGS
// =================================

let selectedUnit =
    localStorage.getItem("climaNowUnit") || "C";


let currentWeatherData =
    null;


let currentLocation =
    null;


let weatherTimezone =
    null;


// =================================
// LOAD SETTINGS
// =================================

function loadSettings() {

    const savedTheme =
        localStorage.getItem("climaNowTheme");

    if (savedTheme === "light") {

        document.body.classList.add("light-mode");

        themeBtn.textContent = "🌙";

    } else {

        document.body.classList.remove("light-mode");

        themeBtn.textContent = "☀️";

    }


    updateUnitButton();

    renderFavorites();

}


loadSettings();


// =================================
// SEASON SYSTEM
// =================================

function checkSeason() {

    const now =
        new Date();

    const month =
        now.getMonth();


    if (month === 11) {

        activateChristmas();

    } else {

        deactivateChristmas();

    }

}


function activateChristmas() {

    document.body.classList.add(
        "christmas-mode"
    );

    createChristmasSnow();

}


function deactivateChristmas() {

    document.body.classList.remove(
        "christmas-mode"
    );


    const snowContainer =
        document.getElementById(
            "snowContainer"
        );


    if (snowContainer) {

        snowContainer.innerHTML = "";

    }

}


function createChristmasSnow() {

    const container =
        document.getElementById(
            "snowContainer"
        );


    if (!container) {
        return;
    }


    container.innerHTML = "";


    for (
        let i = 0;
        i < 45;
        i++
    ) {

        const snow =
            document.createElement("span");


        snow.className =
            "snowflake";


        snow.textContent =
            "❄";


        snow.style.left =
            Math.random() * 100 + "%";


        snow.style.fontSize =
            Math.random() * 12 + 7 + "px";


        snow.style.animationDuration =
            Math.random() * 8 + 7 + "s";


        snow.style.animationDelay =
            "-" + Math.random() * 10 + "s";


        snow.style.setProperty(
            "--drift",
            Math.random() * 160 - 80 + "px"
        );


        container.appendChild(snow);

    }

}


checkSeason();


setInterval(
    checkSeason,
    60 * 60 * 1000
);


// =================================
// SEARCH
// =================================

searchBtn.addEventListener(
    "click",
    searchWeather
);


cityInput.addEventListener(
    "keydown",
    function (event) {

        if (event.key === "Enter") {

            searchWeather();

        }

    }
);


// =================================
// SEARCH SUGGESTIONS
// =================================

let suggestionTimer;


cityInput.addEventListener(
    "input",
    function () {

        const searchText =
            cityInput.value.trim();


        clearTimeout(
            suggestionTimer
        );


        if (
            searchText.length < 2
        ) {

            hideSuggestions();

            return;

        }


        suggestionTimer =
            setTimeout(
                function () {

                    getCitySuggestions(
                        searchText
                    );

                },
                350
            );

    }
);


// =================================
// CLICK OUTSIDE SUGGESTIONS
// =================================

document.addEventListener(
    "click",
    function (event) {

        if (
            !event.target.closest(
                ".search-container"
            )
        ) {

            hideSuggestions();

        }

    }
);


function hideSuggestions() {

    suggestions.innerHTML =
        "";

    suggestions.classList.remove(
        "show"
    );

}


// =================================
// CITY SUGGESTIONS
// =================================

async function getCitySuggestions(
    searchText
) {

    try {

        const url =
            "https://geocoding-api.open-meteo.com/v1/search" +
            "?name=" +
            encodeURIComponent(searchText) +
            "&count=6" +
            "&language=en" +
            "&format=json";


        const response =
            await fetch(url);


        if (!response.ok) {
            return;
        }


        const data =
            await response.json();


        suggestions.innerHTML =
            "";


        if (
            !data.results ||
            data.results.length === 0
        ) {

            hideSuggestions();

            return;

        }


        data.results.forEach(
            function (location) {

                const item =
                    document.createElement("div");


                item.className =
                    "suggestion-item";


                const country =
                    location.country || "";


                const state =
                    location.admin1
                        ? ", " + location.admin1
                        : "";


                item.innerHTML = `

                    <span class="suggestion-icon">
                        📍
                    </span>

                    <div>

                        <strong>
                            ${escapeHtml(
                                location.name
                            )}
                        </strong>

                        <small>
                            ${escapeHtml(
                                state +
                                (
                                    country
                                        ? ", " + country
                                        : ""
                                )
                            )}
                        </small>

                    </div>

                `;


                item.addEventListener(
                    "click",
                    function () {

                        cityInput.value =
                            location.name;


                        hideSuggestions();


                        getWeather(

                            location.latitude,

                            location.longitude,

                            location.name,

                            location.country

                        );

                    }
                );


                suggestions.appendChild(
                    item
                );

            }
        );


        suggestions.classList.add(
            "show"
        );


    } catch (error) {

        console.error(
            "Suggestion error:",
            error
        );

    }

}


// =================================
// SEARCH WEATHER
// =================================

async function searchWeather() {

    const city =
        cityInput.value.trim();


    if (city === "") {

        message.textContent =
            "Please enter a city name.";

        return;

    }


    hideSuggestions();


    message.textContent =
        "Searching for " +
        city +
        "...";


    try {

        const url =
            "https://geocoding-api.open-meteo.com/v1/search" +
            "?name=" +
            encodeURIComponent(city) +
            "&count=1" +
            "&language=en" +
            "&format=json";


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "Could not connect to the location service."
            );

        }


        const data =
            await response.json();


        if (
            !data.results ||
            data.results.length === 0
        ) {

            message.textContent =
                "City not found.";

            return;

        }


        const location =
            data.results[0];


        await getWeather(

            location.latitude,

            location.longitude,

            location.name,

            location.country

        );


    } catch (error) {

        console.error(error);

        message.textContent =
            "Error: " +
            error.message;

    }

}


// =================================
// GET WEATHER
// =================================

async function getWeather(
    latitude,
    longitude,
    name,
    country
) {

    message.textContent =
        "Getting weather information...";


    try {

        const url =
            "https://api.open-meteo.com/v1/forecast" +

            "?latitude=" +
            latitude +

            "&longitude=" +
            longitude +

            "&current=" +
            "temperature_2m," +
            "relative_humidity_2m," +
            "apparent_temperature," +
            "weather_code," +
            "wind_speed_10m" +

            "&hourly=" +
            "temperature_2m," +
            "relative_humidity_2m," +
            "apparent_temperature," +
            "weather_code," +
            "wind_speed_10m" +

            "&daily=" +
            "weather_code," +
            "temperature_2m_max," +
            "temperature_2m_min," +
            "sunrise," +
            "sunset," +
            "precipitation_probability_max" +

            "&timezone=auto" +

            "&forecast_days=7";


        const response =
            await fetch(url);


        if (!response.ok) {

            throw new Error(
                "Weather service could not be reached."
            );

        }


        const data =
            await response.json();


        if (!data.current) {

            throw new Error(
                "Weather data was not returned."
            );

        }


        currentWeatherData =
            data;


        currentLocation = {

            latitude,
            longitude,
            name,
            country

        };


        weatherTimezone =
            data.timezone;


        cityName.textContent =
            name +
            (
                country
                    ? ", " + country
                    : ""
            );


        updateLocalTime(
            data.timezone
        );


        updateCurrentWeather();

        if (typeof window.updateClimaNowCompanion === "function") {
            window.updateClimaNowCompanion(
                data.current.weather_code,
                data.current.temperature_2m,
                getWeatherCondition(data.current.weather_code).text,
                data.current.wind_speed_10m
            );
        }

        createHourlyForecast(
            data.hourly,
            data.current.time
        );


        createForecast(
            data.daily
        );


        updateSaveButton();


        message.textContent =
            "Weather updated successfully.";


    } catch (error) {

        console.error(error);

        message.textContent =
            "Error: " +
            error.message;

    }

}


// =================================
// UPDATE CURRENT WEATHER
// =================================

function updateCurrentWeather() {

    if (!currentWeatherData) {
        return;
    }


    const current =
        currentWeatherData.current;


    temperature.textContent =
        formatTemperature(
            current.temperature_2m
        );


    humidity.textContent =
        current.relative_humidity_2m +
        "%";


    wind.textContent =
        Math.round(
            current.wind_speed_10m
        ) +
        " km/h";


    feelsLike.textContent =
        formatTemperature(
            current.apparent_temperature
        );


    const weather =
        getWeatherCondition(
            current.weather_code
        );


    weatherIcon.textContent =
        weather.icon;


    condition.textContent =
        weather.text;


    sunrise.textContent =
        formatWeatherTime(
            currentWeatherData.daily.sunrise[0]
        );


    sunset.textContent =
        formatWeatherTime(
            currentWeatherData.daily.sunset[0]
        );

}


// =================================
// UNIT SYSTEM
// =================================

function formatTemperature(
    celsius
) {

    if (selectedUnit === "F") {

        const fahrenheit =
            (celsius * 9 / 5) + 32;


        return (
            Math.round(fahrenheit) +
            "°F"
        );

    }


    return (
        Math.round(celsius) +
        "°C"
    );

}


function updateUnitButton() {

    if (selectedUnit === "C") {

        unitBtn.textContent =
            "°C";

    } else {

        unitBtn.textContent =
            "°F";

    }

}


unitBtn.addEventListener(
    "click",
    function () {

        selectedUnit =
            selectedUnit === "C"
                ? "F"
                : "C";


        localStorage.setItem(
            "climaNowUnit",
            selectedUnit
        );


        updateUnitButton();


        updateCurrentWeather();


        if (currentWeatherData) {

            createHourlyForecast(

                currentWeatherData.hourly,

                currentWeatherData.current.time

            );


            createForecast(
                currentWeatherData.daily
            );

        }

    }
);


// =================================
// LOCAL TIME
// =================================

function updateLocalTime(
    timezone
) {

    function update() {

        const now =
            new Date();


        const time =
            new Intl.DateTimeFormat(
                "en-US",
                {

                    timeZone:
                        timezone,

                    hour:
                        "2-digit",

                    minute:
                        "2-digit",

                    second:
                        "2-digit",

                    hour12:
                        true

                }
            ).format(now);


        const date =
            new Intl.DateTimeFormat(
                "en-US",
                {

                    timeZone:
                        timezone,

                    weekday:
                        "long",

                    year:
                        "numeric",

                    month:
                        "long",

                    day:
                        "numeric"

                }
            ).format(now);


        localTime.textContent =
            time;


        localDate.textContent =
            date;

    }


    update();


    if (window.weatherClock) {

        clearInterval(
            window.weatherClock
        );

    }


    window.weatherClock =
        setInterval(
            update,
            1000
        );

}


// =================================
// HOURLY FORECAST
// =================================

function createHourlyForecast(
    hourlyData,
    currentTime
) {

    hourly.innerHTML =
        "";


    if (!hourlyData) {
        return;
    }


    let startIndex =
        hourlyData.time.indexOf(
            currentTime
        );


    if (startIndex === -1) {

        startIndex = 0;

    }


    const hoursToShow =
        Math.min(
            startIndex + 24,
            hourlyData.time.length
        );


    for (
        let i = startIndex;
        i < hoursToShow;
        i++
    ) {

        const weather =
            getWeatherCondition(
                hourlyData.weather_code[i]
            );


        const time =
            new Date(
                hourlyData.time[i]
            );


        const hourText =
            new Intl.DateTimeFormat(
                "en-US",
                {

                    hour: "numeric",

                    minute: "2-digit"

                }
            ).format(time);


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "hourly-card";


        card.innerHTML = `

            <span class="hour-time">
                ${hourText}
            </span>

            <div class="hour-icon">
                ${weather.icon}
            </div>

            <strong>
                ${formatTemperature(
                    hourlyData.temperature_2m[i]
                )}
            </strong>

            <small>
                ${weather.text}
            </small>

            <small>
                💧 ${hourlyData.relative_humidity_2m[i]}%
            </small>

        `;


        hourly.appendChild(
            card
        );

    }

}


// =================================
// 7 DAY FORECAST
// =================================

function createForecast(
    daily
) {

    forecast.innerHTML =
        "";


    if (!daily) {
        return;
    }


    for (
        let i = 0;
        i < 7;
        i++
    ) {

        const weather =
            getWeatherCondition(
                daily.weather_code[i]
            );


        const dateParts =
            daily.time[i].split("-");


        const forecastDate =
            new Date(

                Number(dateParts[0]),

                Number(dateParts[1]) - 1,

                Number(dateParts[2])

            );


        const day =
            forecastDate.toLocaleDateString(
                "en-US",
                {
                    weekday: "short"
                }
            );


        const rainChance =
            daily.precipitation_probability_max
                ? daily.precipitation_probability_max[i]
                : 0;


        const card =
            document.createElement(
                "div"
            );


        card.className =
            "forecast-card";


        card.innerHTML = `

            <h3>
                ${day}
            </h3>

            <div class="forecast-icon">
                ${weather.icon}
            </div>

            <p>
                ${weather.text}
            </p>

            <strong>
                ${formatTemperature(
                    daily.temperature_2m_max[i]
                )}
            </strong>

            <span>
                ${formatTemperature(
                    daily.temperature_2m_min[i]
                )}
            </span>

            <small class="rain-chance">
                💧 ${rainChance}% rain
            </small>

        `;


        forecast.appendChild(
            card
        );

    }

}


// =================================
// WEATHER TIME
// =================================

function formatWeatherTime(
    time
) {

    return time.substring(
        11,
        16
    );

}


// =================================
// WEATHER CONDITIONS
// =================================

function getWeatherCondition(
    code
) {

    if (code === 0) {

        return {
            text: "Clear Sky",
            icon: "☀️"
        };

    }


    if (code === 1) {

        return {
            text: "Mainly Clear",
            icon: "🌤️"
        };

    }


    if (code === 2) {

        return {
            text: "Partly Cloudy",
            icon: "⛅"
        };

    }


    if (code === 3) {

        return {
            text: "Cloudy",
            icon: "☁️"
        };

    }


    if (
        code >= 45 &&
        code <= 48
    ) {

        return {
            text: "Foggy",
            icon: "🌫️"
        };

    }


    if (
        code >= 51 &&
        code <= 57
    ) {

        return {
            text: "Drizzle",
            icon: "🌦️"
        };

    }


    if (
        code >= 61 &&
        code <= 67
    ) {

        return {
            text: "Rain",
            icon: "🌧️"
        };

    }


    if (
        code >= 71 &&
        code <= 77
    ) {

        return {
            text: "Snow",
            icon: "❄️"
        };

    }


    if (
        code >= 80 &&
        code <= 82
    ) {

        return {
            text: "Rain Showers",
            icon: "🌦️"
        };

    }


    if (
        code >= 95 &&
        code <= 99
    ) {

        return {
            text: "Thunderstorm",
            icon: "⛈️"
        };

    }


    return {

        text: "Unknown Weather",

        icon: "🌍"

    };

}


// =================================
// MY LOCATION
// =================================

locationBtn.addEventListener(
    "click",
    function () {

        if (!navigator.geolocation) {

            message.textContent =
                "Your browser does not support location.";

            return;

        }


        message.textContent =
            "Getting your location...";


        navigator.geolocation.getCurrentPosition(

            async function (position) {

                const latitude =
                    position.coords.latitude;


                const longitude =
                    position.coords.longitude;


                await getLocationName(
                    latitude,
                    longitude
                );

            },


            function () {

                message.textContent =
                    "Location permission was denied.";

            },

            {

                enableHighAccuracy: true,

                timeout: 10000,

                maximumAge: 300000

            }

        );

    }
);


// =================================
// REVERSE LOCATION
// =================================

async function getLocationName(
    latitude,
    longitude
) {

    try {

        const url =
            "https://geocoding-api.open-meteo.com/v1/reverse" +
            "?latitude=" +
            latitude +
            "&longitude=" +
            longitude +
            "&language=en" +
            "&format=json";


        const response =
            await fetch(url);


        if (response.ok) {

            const data =
                await response.json();


            if (
                data.results &&
                data.results.length
            ) {

                const location =
                    data.results[0];


                await getWeather(

                    latitude,

                    longitude,

                    location.name,

                    location.country

                );


                return;

            }

        }


        await getWeather(

            latitude,

            longitude,

            "Your Location",

            ""

        );


    } catch (error) {

        await getWeather(

            latitude,

            longitude,

            "Your Location",

            ""

        );

    }

}


// =================================
// FAVORITE CITIES
// =================================

function getFavorites() {

    try {

        return JSON.parse(
            localStorage.getItem(
                "climaNowFavorites"
            )
        ) || [];

    } catch {

        return [];

    }

}


function saveFavorites(
    favoritesList
) {

    localStorage.setItem(
        "climaNowFavorites",
        JSON.stringify(
            favoritesList
        )
    );

}


saveCityBtn.addEventListener(
    "click",
    function () {

        if (!currentLocation) {

            message.textContent =
                "Search for a city first.";

            return;

        }


        const favoritesList =
            getFavorites();


        const alreadySaved =
            favoritesList.some(
                function (city) {

                    return (
                        city.latitude ===
                            currentLocation.latitude &&

                        city.longitude ===
                            currentLocation.longitude

                    );

                }
            );


        if (alreadySaved) {

            message.textContent =
                "This city is already saved.";

            return;

        }


        favoritesList.push(
            currentLocation
        );


        saveFavorites(
            favoritesList
        );


        renderFavorites();

        updateSaveButton();


        message.textContent =
            "City saved to your favorites.";

    }
);


function updateSaveButton() {

    if (!currentLocation) {

        saveCityBtn.textContent =
            "☆ Save City";

        return;

    }


    const favoritesList =
        getFavorites();


    const saved =
        favoritesList.some(
            function (city) {

                return (
                    city.latitude ===
                        currentLocation.latitude &&

                    city.longitude ===
                        currentLocation.longitude

                );

            }
        );


    if (saved) {

        saveCityBtn.textContent =
            "★ Saved";

    } else {

        saveCityBtn.textContent =
            "☆ Save City";

    }

}


function renderFavorites() {

    favorites.innerHTML =
        "";


    const favoritesList =
        getFavorites();


    if (
        favoritesList.length === 0
    ) {

        favorites.innerHTML = `

            <p class="empty-favorites">
                No favorite cities yet.
            </p>

        `;

        return;

    }


    favoritesList.forEach(
        function (city, index) {

            const card =
                document.createElement(
                    "div"
                );


            card.className =
                "favorite-card";


            card.innerHTML = `

                <div>

                    <strong>
                        ${escapeHtml(
                            city.name
                        )}
                    </strong>

                    <small>
                        ${escapeHtml(
                            city.country || ""
                        )}
                    </small>

                </div>

                <button
                    class="favorite-open"
                    type="button"
                >
                    View
                </button>

                <button
                    class="favorite-delete"
                    type="button"
                    aria-label="Remove favorite"
                >
                    ×
                </button>

            `;


            card
                .querySelector(
                    ".favorite-open"
                )
                .addEventListener(
                    "click",
                    function () {

                        cityInput.value =
                            city.name;


                        getWeather(

                            city.latitude,

                            city.longitude,

                            city.name,

                            city.country

                        );


                        document
                            .getElementById(
                                "weather"
                            )
                            .scrollIntoView({
                                behavior: "smooth"
                            });

                    }
                );


            card
                .querySelector(
                    ".favorite-delete"
                )
                .addEventListener(
                    "click",
                    function () {

                        const updated =
                            getFavorites();


                        updated.splice(
                            index,
                            1
                        );


                        saveFavorites(
                            updated
                        );


                        renderFavorites();

                        updateSaveButton();

                    }
                );


            favorites.appendChild(
                card
            );

        }
    );

}


// =================================
// DARK / LIGHT MODE
// =================================

themeBtn.addEventListener(
    "click",
    function () {

        document.body.classList.toggle(
            "light-mode"
        );


        const isLight =
            document.body.classList.contains(
                "light-mode"
            );


        localStorage.setItem(
            "climaNowTheme",
            isLight
                ? "light"
                : "dark"
        );


        themeBtn.textContent =
            isLight
                ? "🌙"
                : "☀️";

    }
);


// =================================
// HTML SAFETY
// =================================

function escapeHtml(
    text
) {

    const div =
        document.createElement(
            "div"
        );


    div.textContent =
        text || "";


    return div.innerHTML;

}