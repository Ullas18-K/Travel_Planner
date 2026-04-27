import { runAgentWithTools } from '../utils/agentRunner.js';
import { allFunctionDeclarations } from '../tools/index.js';
import { getRouteDuration } from '../mcp/mapsMCP.js';

const SYSTEM_INSTRUCTION = `You are the Logistics & Transit Agent for a travel planning system.
Your ONLY job is to structure the practical travel details. You must:
1. Search for active flight routes to the destination for the travel dates
2. Find hotel options in different budget ranges
3. Research local transit options (metro, taxi, buses)
4. Calculate transit times between key locations using maps data
Structure your output as a clear logistics plan.`;

export async function runLogisticsAgent({ destination, country, startDate, endDate, travelers, homeCity }) {
  try {
    // Try to get route duration from home city to destination
    let routeInfo = '';
    if (homeCity) {
      const route = await getRouteDuration({ origin: homeCity, destination, mode: 'driving' });
      routeInfo = `Route information from ${homeCity}: ${JSON.stringify(route)}`;
    }

    const prompt = `
Destination: ${destination}, ${country}
Travel dates: ${startDate} to ${endDate}
Number of travelers: ${travelers}
Home city: ${homeCity || 'Not specified'}
${routeInfo}

Search for and provide:
1. Flight options and routes from ${homeCity || 'major cities'} to ${destination} for the specified dates
2. Hotel recommendations in different budget ranges (budget, mid-range, luxury)
3. Local transportation options (metro, taxi, buses, car rentals)
4. Estimated transit times between major attractions

Use geocoding to get precise locations. Structure as a clear logistics plan.
    `;

    // Tools: webSearch (grounding) + geocoding
    const geocodingDeclaration = allFunctionDeclarations[2]; // geocoding is at index 2

    return await runAgentWithTools(
      SYSTEM_INSTRUCTION,
      prompt,
      [geocodingDeclaration],
      true // enable Google Search Grounding
    );
  } catch (err) {
    return `Logistics planning unavailable due to error: ${err.message}. Please research flights and hotels independently.`;
  }
}
