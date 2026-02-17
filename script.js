let tempChart; // Prevent duplicate charts

async function getWeather() {

    // Show loading message
    document.getElementById("weatherResult").innerHTML = "Loading...";

    const city = document.getElementById("cityInput").value;
    const apiKey = "0ed60c3614d7baf2317b53940cab0537";
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        console.log(data);

        // Check if request failed
        if (!response.ok) {
            document.getElementById("weatherResult").innerHTML = data.message;
            return;
        }

        // Get weather condition
        const condition = data.weather[0].main;

        // 🌈 Gradient backgrounds
        if (condition === "Clouds") {
            document.body.style.background =
                "linear-gradient(to right, #757f9a, #d7dde8)";
        }
        else if (condition === "Clear") {
            document.body.style.background =
                "linear-gradient(to right, #fceabb, #f8b500)";
        }
        else if (condition === "Rain") {
            document.body.style.background =
                "linear-gradient(to right, #4b79a1, #283e51)";
        }
        else if (condition === "Thunderstorm") {
            document.body.style.background =
                "linear-gradient(to right, #141e30, #243b55)";
        }
        else if (condition === "Snow") {
            document.body.style.background =
                "linear-gradient(to right, #e6dada, #274046)";
        }
        else {
            document.body.style.background =
                "linear-gradient(to right, #4facfe, #00f2fe)";
        }

        // 🌟 Map emoji to condition
        let emoji = "";

        if (condition === "Clear") {
            emoji = "☀️";
        }
        else if (condition === "Clouds") {
            emoji = "☁️";
        }
        else if (condition === "Rain") {
            emoji = "🌧️";
        }
        else if (condition === "Thunderstorm") {
            emoji = "⛈️";
        }
        else if (condition === "Snow") {
            emoji = "❄️";
        }
        else if (condition === "Drizzle") {
            emoji = "🌦️";
        }
        else if (condition === "Mist" || condition === "Fog") {
            emoji = "🌫️";
        }
        else {
            emoji = "🌍";
        }

        // Weather icon
        const icon = data.weather[0].icon;

        // Display weather info
        document.getElementById("weatherResult").innerHTML = `
            <h2>${data.name}</h2>
            <img src="https://openweathermap.org/img/wn/${icon}@2x.png">
            <p>Temperature: ${data.main.temp} °C</p>
            <p>Weather: ${data.weather[0].description} ${emoji}</p>
            <p>Humidity: ${data.main.humidity}%</p>
        `;

        // ✅ Step 1: Fetch 5-day forecast and draw temperature trend
        getForecast(city);

    } catch (error) {
        console.error(error);
        document.getElementById("weatherResult").innerHTML = "Error fetching data";
    }

}

document.getElementById("cityInput")
    .addEventListener("keypress", function(event) {
        if (event.key === "Enter") {
            getWeather();
        }
});

// Date & Time + Greeting
function updateDateTime() {
    const now = new Date();

    const hours = now.getHours();

    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };

    const date = now.toLocaleDateString(undefined, options);
    const time = now.toLocaleTimeString();

    // 👋 Greeting logic
    let greetingText = "";

    if (hours < 12) {
        greetingText = "Good Morning 👋";
    } else {
        greetingText = "Good Evening 👋";
    }

    document.getElementById("greeting").innerHTML = greetingText;

    document.getElementById("dateTime").innerHTML = `
        <p class="date">${date}</p>
        <p class="time">${time}</p>
    `;
}

setInterval(updateDateTime, 1000);
updateDateTime();

// 🌡️ 5-Day Forecast & Temperature Trend Graph

async function getForecast(city) {
    const apiKey = "0ed60c3614d7baf2317b53940cab0537";
    const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            console.error("Forecast Error:", data.message);
            return;
        }

        const labels = [];
        const temperatures = [];

        // ✅ Function to map weather condition to emoji
        function getWeatherEmoji(condition) {
            switch (condition) {
                case "Clear": return "☀️";
                case "Clouds": return "☁️";
                case "Rain": return "🌧️";
                case "Thunderstorm": return "⛈️";
                case "Snow": return "❄️";
                case "Drizzle": return "🌦️";
                case "Mist":
                case "Fog": return "🌫️";
                default: return "🌍";
            }
        }

        // One forecast per day (every 8 entries = 24 hours)
        for (let i = 0; i < data.list.length; i += 8) {
            const date = new Date(data.list[i].dt_txt);
            const weekday = date.toLocaleDateString("en-US", { weekday: "short" });
            const temp = data.list[i].main.temp;
            const condition = data.list[i].weather[0].main;
            const emoji = getWeatherEmoji(condition);

            // Label includes emoji
            labels.push(`${weekday} ${emoji}`);
            temperatures.push(temp);
        }

        const ctx = document.getElementById("tempChart").getContext("2d");

        // Destroy previous chart if exists
        if (tempChart) {
            tempChart.destroy();
        }

        // Create new Chart.js line graph
        tempChart = new Chart(ctx, {
            type: "line",
            data: {
                labels: labels,
                datasets: [{
                    label: "5-Day Temperature (°C)",
                    data: temperatures,
                    borderColor: "#ffffff",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        labels: { color: "white" }
                    }
                },
                scales: {
                    x: {
                        ticks: { 
                            color: "white",
                            maxRotation: 0,
                            minRotation: 0
                        }
                    },
                    y: {
                        ticks: { color: "white" }
                    }
                }
            }
        });

    } catch (error) {
        console.error("Forecast Fetch Error:", error);
    }
}
