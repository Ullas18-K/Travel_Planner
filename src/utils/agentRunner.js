import { genAI, MODEL_NAME } from './geminiClient.js';
import { toolExecutors } from '../tools/index.js';

export async function runAgentWithTools(
  systemInstruction,
  userPrompt,
  allowedDeclarations = [],
  useSearch = false
) {
  const tools = [];
  if (useSearch) tools.push({ googleSearch: {} });
  if (allowedDeclarations.length > 0) {
    tools.push({ functionDeclarations: allowedDeclarations });
  }

  const contents = [{ role: 'user', parts: [{ text: userPrompt }] }];

  let iterationCount = 0;
  const maxIterations = 3; // Reduced from 10 to save API calls

  while (iterationCount < maxIterations) {
    iterationCount++;

    // Add cooldown between iterations to avoid rate limits
    if (iterationCount > 1) {
      const cooldown = 1000; // 1 second cooldown between iterations
      await new Promise(resolve => setTimeout(resolve, cooldown));
    }

    const response = await genAI.models.generateContent({
      model: MODEL_NAME,
      systemInstruction,
      contents,
      tools: tools.length > 0 ? tools : undefined
    });

    const candidate = response.candidates[0];
    const parts = candidate.content.parts;

    // Check if there are function calls to handle
    const functionCalls = parts.filter(p => p.functionCall);
    
    if (functionCalls.length === 0) {
      // No more tool calls — return the text response
      return parts.find(p => p.text)?.text ?? '';
    }

    // Execute each function call and collect results
    const functionResults = [];
    for (const part of functionCalls) {
      const { name, args } = part.functionCall;
      const executor = toolExecutors[name];
      let result;
      if (executor) {
        try {
          result = await executor(args);
        } catch (err) {
          result = { error: `Tool execution failed: ${err.message}` };
        }
      } else {
        result = { error: `Unknown tool: ${name}` };
      }
      functionResults.push({
        functionResponse: { name, response: result }
      });
    }

    // Add model response and tool results to conversation history
    contents.push({ role: 'model', parts });
    contents.push({ role: 'user', parts: functionResults });
    // Loop continues — model will now generate response using tool results
  }

  // If we hit max iterations, return what we have
  return 'Agent reached maximum iteration limit. Please try again with a simpler request.';
}
