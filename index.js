// =================================
// WELCOME SCREEN
// =================================

const welcomeScreen =
    document.getElementById(
        "welcomeScreen"
    );


const enterBtn =
    document.getElementById(
        "enterBtn"
    );


// =================================
// CHECK WELCOME SCREEN
// =================================

function checkWelcomeScreen() {

    const hasEntered =
        localStorage.getItem(
            "climaNowEntered"
        );


    if (hasEntered === "true") {

        welcomeScreen.classList.add(
            "hidden"
        );

    }

}


checkWelcomeScreen();


// =================================
// ENTER CLIMANOW
// =================================

enterBtn.addEventListener(
    "click",
    function () {

        localStorage.setItem(
            "climaNowEntered",
            "true"
        );


        welcomeScreen.classList.add(
            "hidden"
        );

    }
);


// =================================
// ELEMENTS
// =================================

const cityInput =
    document.getElementById(
        "cityInput"
    );


const searchBtn =
    document.getElementById(
        "searchBtn"
    );


const locationBtn =
    document.getElementById(
        "locationBtn"
    );


const themeBtn =
    document.getElementById(
        "themeBtn"
    );


const suggestions =
    document.getElementById(
        "suggestions"
    );


const cityName =
    document.getElementById(
        "cityName"
    );


const weatherIcon =
    document.getElementById(
        "weatherIcon"
    );


const temperature =
    document.getElementById(
        "temperature"
    );


const condition =
    document.getElementById(
        "condition"
    );


const humidity =
    document.getElementById(
        "humidity"
    );


const wind =
    document.getElementById(
        "wind"
    );


const feelsLike =
    document.getElementById(
        "feelsLike"
    );


const sunrise =
    document.getElementById(
        "sunrise"
    );


const sunset =
    document.getElementById(
        "sunset"
    );


const localTime =
    document.getElementById(
        "localTime"
    );


const localDate =
    document.getElementById(
        "localDate"
    );


const forecast =
    document.getElementById(
        "forecast"
    );


const message =
    document.getElementById(
        "message"
    );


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

        snowContainer.innerHTML =
            "";

    }

}


// =================================
// CHRISTMAS SNOW
// =================================

function createChristmasSnow() {

    const container =
        document.getElementById(
            "snowContainer"
        );


    if (!container) {
        return;
    }


    container.innerHTML =
        "";


    const snowCount =
        45;


    for (
        let i = 0;
        i < snowCount;
        i++
    ) {

        const snow =
            document.createElement(
                "span"
            );


        snow.className =
            "snowflake";


        snow.textContent =
            "❄";


        const size =
            Math.random() * 12 + 7;


        const left =
            Math.random() * 100;


        const duration =
            Math.random() * 8 + 7;


        const delay =
            Math.random() * 10;


        const drift =
            Math.random() * 160 - 80;


        snow.style.left =
            left + "%";


        snow.style.fontSize =
            size + "px";


        snow.style.animationDuration =
            duration + "s";


        snow.style.animationDelay =
            "-" + delay + "s";


        snow.style.setProperty(
            "--drift",
            drift + "px"
        );


        container.appendChild(
            snow
        );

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
// SUGGESTIONS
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

            suggestions.innerHTML =
                "";

            suggestions.classList.remove(
                "show"
            );

            return;

        }


        suggestionTimer =
            setTimeout(
                function () {

                    getCitySuggestions(
                        searchText
                    );

                },
                400
            );

    }
);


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
            encodeURIComponent(
                searchText
            ) +

            "&count=5" +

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

            suggestions.classList.remove(
                "show"
            );

            return;

        }


        data.results.forEach(
            function (location) {

                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "suggestion-item";


                const country =
                    location.country ||
                    "";


                const state =
                    location.admin1
                        ? ", " +
                          location.admin1
                        : "";


                item.innerHTML = `

                    <span class="suggestion-icon">
                        📍
                    </span>

                    <div>

                        <strong>
                            ${location.name}
                        </strong>

                        <small>
                            ${state}${country ? ", " + country : ""}
                        </small>

                    </div>

                `;


                item.addEventListener(
                    "click",
                    function () {

                        cityInput.value =
                            location.name;


                        suggestions.innerHTML =
                            "";


                        suggestions.classList.remove(
                            "show"
                        );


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


    suggestions.innerHTML =
        "";


    suggestions.classList.remove(
        "show"
    );


    message.textContent =
        "Searching for " +
        city +
        "...";


    try {

        const url =
            "https://geocoding-api.open-meteo.com/v1/search" +

            "?name=" +
            encodeURIComponent(
                city
            ) +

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

            "&daily=" +

            "weather_code," +

            "temperature_2m_max," +

            "temperature_2m_min," +

            "sunrise," +

            "sunset" +

            "&timezone=auto" +

            "&forecast_days=5";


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


        temperature.textContent =
            Math.round(
                data.current.temperature_2m
            ) +
            "°C";


        humidity.textContent =
            data.current.relative_humidity_2m +
            "%";


        wind.textContent =
            Math.round(
                data.current.wind_speed_10m
            ) +
            " km/h";


        feelsLike.textContent =
            Math.round(
                data.current.apparent_temperature
            ) +
            "°C";


        const weather =
            getWeatherCondition(
                data.current.weather_code
            );


        weatherIcon.textContent =
            weather.icon;


        condition.textContent =
            weather.text;


        sunrise.textContent =
            formatWeatherTime(
                data.daily.sunrise[0]
            );


        sunset.textContent =
            formatWeatherTime(
                data.daily.sunset[0]
            );


        createForecast(
            data.daily
        );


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
// FORECAST
// =================================

function createForecast(
    daily
) {

    forecast.innerHTML =
        "";


    for (
        let i = 0;
        i < 5;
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

                Number(
                    dateParts[0]
                ),

                Number(
                    dateParts[1]
                ) - 1,

                Number(
                    dateParts[2]
                )

            );


        const day =
            forecastDate.toLocaleDateString(
                "en-US",
                {
                    weekday: "short"
                }
            );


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
                ${Math.round(
                    daily.temperature_2m_max[i]
                )}°C
            </strong>

            <span>
                ${Math.round(
                    daily.temperature_2m_min[i]
                )}°C
            </span>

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

            function (position) {


                const latitude =
                    position.coords.latitude;


                const longitude =
                    position.coords.longitude;


                getWeather(

                    latitude,

                    longitude,

                    "Your Location",

                    ""

                );

            },


            function () {

                message.textContent =
                    "Location permission was denied.";

            }

        );

    }
);


// =================================
// DARK / LIGHT MODE
// =================================

themeBtn.addEventListener(
    "click",
    function () {


        document.body.classList.toggle(
            "light-mode"
        );


        if (
            document.body.classList.contains(
                "light-mode"
            )
        ) {

            themeBtn.textContent =
                "☀️";

        } else {

            themeBtn.textContent =
                "🌙";

        }

    }
);