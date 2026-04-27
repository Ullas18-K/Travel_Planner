import { runAgentWithTools } from '../utils/agentRunner.js';
import { allFunctionDeclarations } from '../tools/index.js';

const SYSTEM_INSTRUCTION = `You are the Budget & Finance Agent for a travel planning system.
Your ONLY job is to calculate and track trip expenses. You must:
1. Estimate costs for flights, accommodation, food, and activities
2. Use the calculator to sum up total costs accurately  
3. Convert all costs to INR using live exchange rates
4. Check if the total fits within the user's stated budget
5. Suggest where to save money if over budget
Always show your calculations. Be precise with numbers.`;

export async function runBudgetAgent({ destination, country, budget, currency, travelers, logisticsReport, experienceReport }) {
  try {
    const prompt = `
Destination: ${destination}, ${country}
Budget: ${budget} ${currency}
Number of travelers: ${travelers}

LOGISTICS REPORT (contains flight and hotel cost estimates):
${logisticsReport}

EXPERIENCE REPORT (contains activity and dining recommendations):
${experienceReport}

Based on the above reports:
1. Extract estimated costs for flights, accommodation, food, and activities
2. Use the calculator tool to sum up total costs accurately
3. Use the convert_currency tool to convert all costs to ${currency}
4. Check if the total fits within the budget of ${budget} ${currency}
5. Provide a detailed budget breakdown
6. If over budget, suggest specific ways to save money

Show all your calculations clearly.
    `;

    // Tools: currencyConverter + calculator ONLY
    const currencyDeclaration = allFunctionDeclarations[1]; // currency converter at index 1
    const calculatorDeclaration = allFunctionDeclarations[3]; // calculator at index 3

    return await runAgentWithTools(
      SYSTEM_INSTRUCTION,
      prompt,
      [currencyDeclaration, calculatorDeclaration],
      false // NO search grounding for budget agent
    );
  } catch (err) {
    return `Budget analysis unavailable due to error: ${err.message}. Please calculate costs manually.`;
  }
}
