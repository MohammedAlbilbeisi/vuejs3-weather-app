/**
 * Maps Open-Meteo WMO weather code to OpenWeatherMap-style weather description and icon
 * @param {number} code - WMO weather code from Open-Meteo API
 * @returns {Object} Weather info object with description and icon
 */
export function getWeatherInfo(code) {
  const weatherMap = {
    0: { description: "clear sky", icon: "01" },
    1: { description: "mainly clear", icon: "02" },
    2: { description: "partly cloudy", icon: "03" },
    3: { description: "overcast", icon: "04" },
    45: { description: "foggy", icon: "50" },
    48: { description: "depositing rime fog", icon: "50" },
    51: { description: "light drizzle", icon: "09" },
    53: { description: "moderate drizzle", icon: "09" },
    55: { description: "dense drizzle", icon: "09" },
    56: { description: "light freezing drizzle", icon: "13" },
    57: { description: "dense freezing drizzle", icon: "13" },
    61: { description: "slight rain", icon: "10" },
    63: { description: "moderate rain", icon: "10" },
    65: { description: "heavy rain", icon: "10" },
    66: { description: "light freezing rain", icon: "13" },
    67: { description: "heavy freezing rain", icon: "13" },
    71: { description: "slight snow", icon: "13" },
    73: { description: "moderate snow", icon: "13" },
    75: { description: "heavy snow", icon: "13" },
    77: { description: "snow grains", icon: "13" },
    80: { description: "slight rain showers", icon: "09" },
    81: { description: "moderate rain showers", icon: "09" },
    82: { description: "violent rain showers", icon: "09" },
    85: { description: "slight snow showers", icon: "13" },
    86: { description: "heavy snow showers", icon: "13" },
    95: { description: "thunderstorm", icon: "11" },
    96: { description: "thunderstorm with slight hail", icon: "11" },
    99: { description: "thunderstorm with heavy hail", icon: "11" }
  };
  
  // Get weather info from map or use default if code is unknown
  const info = weatherMap[code] || { description: "unknown", icon: "03" };
  
  // Determine whether to use day or night icon (6 AM - 6 PM = day)
  const hour = new Date().getHours();
  const isDay = hour >= 6 && hour < 18;
  
  return {
    ...info,
    icon: info.icon + (isDay ? "d" : "n")
  };
}
