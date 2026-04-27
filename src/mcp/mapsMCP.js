// Direct maps API integration (fallback when MCP unavailable)
import axios from 'axios';

export async function getRouteDuration({ origin, destination, mode = 'driving' }) {
  try {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;
    
    // If no API key, return a helpful message instead of failing
    if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
      return {
        origin,
        destination,
        mode,
        message: 'Google Maps API key not configured. Route calculation unavailable.',
        suggestion: 'Use Google Maps or local transit apps for route planning.'
      };
    }
    
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&mode=${mode}&key=${apiKey}`;
    const res = await axios.get(url);
    
    if (res.data.status !== 'OK') {
      return {
        error: `Route calculation failed: ${res.data.status}`,
        duration: 'Route data unavailable'
      };
    }
    
    const route = res.data.routes[0];
    const leg = route.legs[0];
    
    return {
      origin: leg.start_address,
      destination: leg.end_address,
      distance: leg.distance.text,
      duration: leg.duration.text,
      mode
    };
  } catch (err) {
    return {
      error: `Route calculation failed: ${err.message}`,
      duration: 'Route data unavailable',
      suggestion: 'Use Google Maps or local transit apps for route planning.'
    };
  }
}

export async function closeMapsMCP() {
  // No cleanup needed for direct API calls
}
