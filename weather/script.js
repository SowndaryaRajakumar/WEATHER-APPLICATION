const searchBtn = document.getElementById("search-btn");
const geoBtn = document.getElementById("geo-btn");
const cityInput = document.getElementById("city-input");
const weatherInfo = document.getElementById("weather-info");
const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const feelslike = document.getElementById("feelslike");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const weatherIcon = document.getElementById("weather-icon");
const localDatetime = document.getElementById("local-datetime");
const forecastDiv = document.getElementById("forecast");
const themeBtn = document.getElementById("theme-toggle");
const unitBtn = document.getElementById("unit-toggle");
const recentDiv = document.getElementById("recent-searches");

let useCelsius = true;

async function getWeather(cityOrCoords) {
  try {
    const url = `https://wttr.in/${cityOrCoords}?format=j1`;
    const response = await fetch(url);

    if (!response.ok) {
      alert("City not found!");
      return;
    }

    const data = await response.json();
    const current = data.current_condition[0];
    let displayCity = cityOrCoords;
    if (!/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(cityOrCoords)) {
      displayCity = cityOrCoords.charAt(0).toUpperCase() + cityOrCoords.slice(1);
    } else if (data.nearest_area && data.nearest_area[0] && data.nearest_area[0].areaName) {
      displayCity = data.nearest_area[0].areaName[0].value;
    }

    cityName.textContent = displayCity;
    if (current.localObsDateTime) {
      localDatetime.textContent = `Local Time: ${current.localObsDateTime}`;
    } else {
      const now = new Date();
      localDatetime.textContent = `Local Time: ${now.toLocaleString()}`;
    }
    temperature.textContent = useCelsius
      ? `🌡 Temperature: ${current.temp_C}°C`
      : `🌡 Temperature: ${current.temp_F}°F`;
    feelslike.textContent = useCelsius
      ? `🤗 Feels Like: ${current.FeelsLikeC}°C`
      : `🤗 Feels Like: ${current.FeelsLikeF}°F`;
    description.textContent = `☁ Condition: ${current.weatherDesc[0].value}`;
    humidity.textContent = `💧 Humidity: ${current.humidity}%`;
    wind.textContent = useCelsius
      ? `💨 Wind Speed: ${current.windspeedKmph} km/h`
      : `💨 Wind Speed: ${(current.windspeedKmph * 0.621371).toFixed(1)} mph`;
    const desc = current.weatherDesc[0].value.toLowerCase();
    if (desc.includes("rain")) {
      weatherIcon.textContent = "🌧";
    } else if (desc.includes("cloud")) {
      weatherIcon.textContent = "☁️";
    } else if (desc.includes("sun") || desc.includes("clear")) {
      weatherIcon.textContent = "☀️";
    } else if (desc.includes("snow")) {
      weatherIcon.textContent = "❄️";
    } else if (desc.includes("thunder")) {
      weatherIcon.textContent = "⛈️";
    } else {
      weatherIcon.textContent = "🌈";
    }
    document.body.classList.remove("rainy", "sunny", "cloudy");
    if (desc.includes("rain")) {
      document.body.classList.add("rainy");
    } else if (desc.includes("cloud")) {
      document.body.classList.add("cloudy");
    } else if (desc.includes("sun") || desc.includes("clear")) {
      document.body.classList.add("sunny");
    }
    forecastDiv.innerHTML = "<h3>3-Day Forecast</h3>";
    for (let i = 0; i < 3; i++) {
      const day = data.weather[i];
      forecastDiv.innerHTML += `
        <div class="forecast-day">
          <strong>${day.date}</strong><br>
          🌡 Max: ${useCelsius ? day.maxtempC + "°C" : day.maxtempF + "°F"}, 
          Min: ${useCelsius ? day.mintempC + "°C" : day.mintempF + "°F"}<br>
          ☁ ${day.hourly[4].weatherDesc[0].value}
        </div>
      `;
    }

    weatherInfo.classList.remove("hidden");
    if (!/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(cityOrCoords)) {
      let recent = JSON.parse(localStorage.getItem("recentCities") || "[]");
      if (!recent.includes(displayCity)) {
        recent.unshift(displayCity);
        if (recent.length > 5) recent = recent.slice(0, 5);
        localStorage.setItem("recentCities", JSON.stringify(recent));
      }
      renderRecentSearches();
    }
  } catch (error) {
    alert("Error fetching weather data!");
    weatherInfo.classList.add("hidden");
  }
}

function renderRecentSearches() {
  let recent = JSON.parse(localStorage.getItem("recentCities") || "[]");
  if (recent.length === 0) {
    recentDiv.innerHTML = "";
    return;
  }
  recentDiv.innerHTML = `<strong>Recent:</strong> ` + recent.map(c =>
    `<button class="recent-btn">${c}</button>`
  ).join(" ");
  document.querySelectorAll(".recent-btn").forEach(btn => {
    btn.onclick = () => getWeather(btn.textContent);
  });
}
renderRecentSearches();

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) {
    getWeather(city);
    cityInput.value = "";
    cityInput.focus();
  }
});

cityInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    searchBtn.click();
  }
});

geoBtn.addEventListener("click", () => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      await getWeather(`${lat},${lon}`);
    }, () => {
      alert("Unable to access your location.");
    });
  } else {
    alert("Geolocation is not supported by your browser.");
  }
});

themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("light");
});

unitBtn.addEventListener("click", () => {
  useCelsius = !useCelsius;
  if (!weatherInfo.classList.contains("hidden")) {
    getWeather(cityName.textContent);
  }
});