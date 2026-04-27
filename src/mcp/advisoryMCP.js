// Fetches from travel.state.gov or similar public advisory API
import axios from 'axios';

// Simulated MCP interface (wraps REST API in MCP-style calling pattern)
export async function getTravelAdvisory({ country }) {
  try {
    // REST of the World Travel Advisories API (public, no key needed)
    const res = await axios.get(
      `https://www.travel-advisory.info/api?countrycode=${country.toUpperCase().slice(0,2)}`
    );
    const data = Object.values(res.data.data)[0];
    return {
      country: data?.name,
      advisory_level: data?.advisory?.score,
      message: data?.advisory?.message,
      source: 'travel-advisory.info',
      visa_note: 'Check official embassy website for current visa requirements'
    };
  } catch (err) {
    return { error: `Could not fetch advisory: ${err.message}`, advisory_level: 'Unknown', message: 'Advisory data unavailable' };
  }
}
