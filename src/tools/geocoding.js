import axios from 'axios';

export const geocodingDeclaration = {
  name: 'geocode_location',
  description: 'Converts a city name, landmark, or address into precise latitude and longitude coordinates. Use this before calling maps or routing tools.',
  parameters: {
    type: 'object',
    properties: {
      location: { type: 'string', description: 'City name or landmark e.g. "Eiffel Tower, Paris"' }
    },
    required: ['location']
  }
};

export async function geocodingExecutor({ location }) {
  try {
    const key = process.env.OPENCAGE_API_KEY;
    const url = `https://api.opencagedata.com/geocode/v1/json?q=${encodeURIComponent(location)}&key=${key}&limit=1`;
    const res = await axios.get(url);
    const result = res.data.results[0];
    if (!result) return { error: 'Location not found' };
    return {
      location,
      lat: result.geometry.lat,
      lng: result.geometry.lng,
      formatted: result.formatted
    };
  } catch (err) {
    return { error: `Geocoding failed: ${err.message}` };
  }
}
