import { runAgentWithTools } from '../utils/agentRunner.js';
import { allFunctionDeclarations } from '../tools/index.js';

const SYSTEM_INSTRUCTION = `You are the Local Experience Agent for a travel planning system.
Your ONLY job is to identify the best local experiences at the destination. You must:
1. Search for highly-rated restaurants and local cuisines
2. Find current events, festivals, or cultural happenings during the travel dates
3. Identify top tourist attractions and hidden gems
4. Use geocoding to get coordinates of recommended places
Be specific — name actual places with details. Do not handle budgets or transport.`;

export async function runExperienceAgent({ destination, country, startDate, endDate, travelers }) {
  try {
    const prompt = `
Destination: ${destination}, ${country}
Travel dates: ${startDate} to ${endDate}
Number of travelers: ${travelers}

Search for and recommend:
1. Top-rated local restaurants and must-try cuisines
2. Current events, festivals, or cultural happenings during these dates
3. Must-visit tourist attractions and hidden gems
4. Use geocoding to get coordinates for key recommended places

Provide specific names, locations, and brief descriptions for each recommendation.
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
    return `Experience recommendations unavailable due to error: ${err.message}. Please research local attractions independently.`;
  }
}
