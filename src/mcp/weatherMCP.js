// Direct weather API integration (no MCP server needed)
import axios from 'axios';

export async function getWeatherForecast({ city, days = 7 }) {
  try {
    // Using Open-Meteo API (free, no API key required)
    const geocodeUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const geoRes = await axios.get(geocodeUrl);
    
    if (!geoRes.data.results || geoRes.data.results.length === 0) {
      return { error: 'City not found', forecast: `Weather data unavailable for ${city}` };
    }
    
    const { latitude, longitude, name, country } = geoRes.data.results[0];
    
    // Get weather forecast
    const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&timezone=auto&forecast_days=${days}`;
    const weatherRes = await axios.get(weatherUrl);
    
    const daily = weatherRes.data.daily;
    const forecast = daily.time.map((date, i) => ({
      date,
      temp_max: daily.temperature_2m_max[i],
      temp_min: daily.temperature_2m_min[i],
      precipitation: daily.precipitation_sum[i],
      weathercode: daily.weathercode[i]
    }));
    
    return {
      location: `${name}, ${country}`,
      forecast,
      summary: `${days}-day forecast for ${name}: Temperatures ranging from ${Math.min(...daily.temperature_2m_min)}°C to ${Math.max(...daily.temperature_2m_max)}°C`
    };
  } catch (err) {
    return { error: `Weather forecast failed: ${err.message}`, forecast: 'Weather data unavailable' };
  }
}

export async function closeWeatherMCP() {
  // No cleanup needed for direct API calls
}
