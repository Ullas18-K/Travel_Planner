import { getTravelAdvisory } from '../mcp/advisoryMCP.js';
import { getWeatherForecast } from '../mcp/weatherMCP.js';
import { runAgentWithTools } from '../utils/agentRunner.js';
import { allFunctionDeclarations } from '../tools/index.js';

const SYSTEM_INSTRUCTION = `You are the Precaution & Safety Agent for a travel planning system.
Your ONLY job is to assess risks for a travel destination. You must:
1. Check travel advisories and safety levels for the destination country
2. Retrieve a weather forecast for the travel dates
3. Report any health advisories, visa requirements, or safety warnings
4. Give a safety score from 1-10 and a clear recommendation
Be concise and factual. Do not plan activities or logistics — that is another agent's job.`;

export async function runPrecautionAgent({ destination, country, startDate, endDate }) {
  try {
    // First gather MCP data
    const [advisory, weather] = await Promise.all([
      getTravelAdvisory({ country }),
      getWeatherForecast({ city: destination, days: 7 })
    ]);

    const prompt = `
Destination: ${destination}, ${country}
Travel dates: ${startDate} to ${endDate}
Travel Advisory Data: ${JSON.stringify(advisory)}
Weather Forecast Data: ${JSON.stringify(weather)}

Analyse the above data. Use the get_current_datetime tool to contextualise timing.
Provide a safety assessment with: advisory level, weather summary, risks, visa notes, and a safety score out of 10.
    `;

    return await runAgentWithTools(
      SYSTEM_INSTRUCTION,
      prompt,
      [allFunctionDeclarations[0]], // only timeDate
      false
    );
  } catch (err) {
    return `Safety assessment unavailable due to error: ${err.message}. Please proceed with caution and check official travel advisories.`;
  }
}
