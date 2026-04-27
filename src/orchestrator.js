import { runPrecautionAgent } from './agents/precautionAgent.js';
import { runExperienceAgent } from './agents/experienceAgent.js';
import { runLogisticsAgent } from './agents/logisticsAgent.js';
import { runBudgetAgent } from './agents/budgetAgent.js';
import { writeItinerary } from './mcp/filesystemMCP.js';
import { scheduleTrip } from './mcp/calendarMCP.js';
import { genAI, MODEL_NAME } from './utils/geminiClient.js';

const CONCIERGE_INSTRUCTION = `You are the Concierge Agent — the master orchestrator of a travel planning system.
You receive a travel request and delegate to specialist agents. You then synthesize all their reports
into one cohesive, beautifully formatted travel itinerary in Markdown.
The itinerary must include: trip overview, safety notes, day-by-day plan, logistics, budget breakdown, and packing tips.
Write in a warm, helpful travel-guide tone.`;

export async function planTrip(userRequest) {
  console.log('\n🧠 Concierge Agent: Parsing your travel request...\n');

  // Step 1: Use Gemini to extract structured params from the user request
  let parseResponse;
  try {
    parseResponse = await genAI.models.generateContent({
      model: MODEL_NAME,
      contents: [{
        role: 'user',
        parts: [{
          text: `You are a JSON extraction tool. Extract ONLY the following information from this travel request and return it as valid JSON with NO additional text, explanations, or markdown formatting.

Travel Request: "${userRequest}"

IMPORTANT RULES:
- If only a country is mentioned (e.g., "Thailand"), set destination to the country's capital or main tourist city
- If a specific city is mentioned, use that as destination
- destination should NEVER be null - always provide a city name

Return ONLY this JSON structure (fill in the values):
{
  "destination": "city name (REQUIRED - use capital if only country mentioned)",
  "country": "country name",
  "startDate": "YYYY-MM-DD or Month YYYY",
  "endDate": "YYYY-MM-DD or Month YYYY",
  "budget": number,
  "currency": "INR or USD etc",
  "travelers": number,
  "homeCity": "departure city if mentioned, otherwise null"
}

Return ONLY the JSON object, nothing else.`
        }]
      }]
    });
  } catch (err) {
    console.error('❌ Gemini API Error:', err.message);
    throw new Error(`Failed to connect to Gemini API: ${err.message}`);
  }
  
  let tripParams;
  try {
    // Check if response has expected structure
    if (!parseResponse || !parseResponse.candidates || parseResponse.candidates.length === 0) {
      console.error('❌ Invalid response structure:', JSON.stringify(parseResponse, null, 2));
      throw new Error('Gemini returned an invalid response structure');
    }

    const candidate = parseResponse.candidates[0];
    if (!candidate.content || !candidate.content.parts || candidate.content.parts.length === 0) {
      console.error('❌ Invalid candidate structure:', JSON.stringify(candidate, null, 2));
      throw new Error('Gemini response missing content');
    }

    const rawJson = candidate.content.parts[0].text;
    console.log('📄 Raw response from Gemini:', rawJson);
    
    // Clean up the JSON string
    const cleanedJson = rawJson.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    tripParams = JSON.parse(cleanedJson);
    
    // Validate required fields
    if (!tripParams.destination || !tripParams.budget) {
      console.error('❌ Missing required fields in parsed data:', tripParams);
      
      // If destination is null but country exists, use country as destination
      if (!tripParams.destination && tripParams.country) {
        console.log(`⚠️  No specific city mentioned, using ${tripParams.country} as destination`);
        tripParams.destination = tripParams.country;
      } else {
        throw new Error('Parsed data missing destination or budget');
      }
    }

    // Validate dates are not in the past
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1; // 0-indexed, so add 1
    
    // Extract year and month from startDate
    let tripYear = null;
    let tripMonth = null;
    
    if (tripParams.startDate) {
      // Extract year
      const yearMatch = tripParams.startDate.match(/\d{4}/);
      if (yearMatch) {
        tripYear = parseInt(yearMatch[0]);
      }
      
      // Extract month name
      const monthMatch = tripParams.startDate.match(/(January|February|March|April|May|June|July|August|September|October|November|December)/i);
      if (monthMatch) {
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        tripMonth = monthNames.findIndex(m => m.toLowerCase() === monthMatch[0].toLowerCase()) + 1;
      }
    }
    
    // Check if trip is in the past
    if (tripYear && tripYear < currentYear) {
      // Trip year is definitely in the past
      throw new Error(`❌ Invalid trip date: ${tripParams.startDate} is in the past. Today is ${today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. Please choose a future date.`);
    } else if (tripYear === currentYear && tripMonth) {
      // Same year - check if month is in the past
      if (tripMonth < currentMonth) {
        throw new Error(`❌ Invalid trip date: ${tripParams.startDate} is in the past. Today is ${today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}. Please choose a future date.`);
      }
    }
  } catch (err) {
    console.error('❌ Parse Error:', err.message);
    console.error('Full response object:', JSON.stringify(parseResponse, null, 2));
    throw new Error('Could not parse trip details from your request. Please include destination, dates, and budget.');
  }

  console.log('📋 Trip parameters extracted:', tripParams);

  // Step 2: Run all sub-agents in parallel (where safe to do so)
  console.log('\n🔀 Delegating to specialist agents in parallel...\n');
  
  // Add initial cooldown before starting agents (to avoid hitting rate limits)
  console.log('⏳ Cooling down for 2 seconds before starting agents...');
  await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second cooldown
  
  const [safetyReport, experienceReport, logisticsReport] = await Promise.all([
    (async () => { console.log('  🛡️  Precaution Agent running...'); return runPrecautionAgent(tripParams); })(),
    (async () => { console.log('  🎭  Experience Agent running...'); return runExperienceAgent(tripParams); })(),
    (async () => { console.log('  ✈️   Logistics Agent running...'); return runLogisticsAgent(tripParams); })(),
  ]);

  // Cooldown before budget agent
  console.log('\n⏳ Cooling down for 2 seconds before budget agent...');
  await new Promise(resolve => setTimeout(resolve, 2000)); // 2 second cooldown

  // Budget agent runs after logistics (needs cost data)
  console.log('  💰  Budget Agent running...');
  const budgetReport = await runBudgetAgent({ ...tripParams, logisticsReport, experienceReport });

  // Cooldown before synthesis
  console.log('\n⏳ Cooling down for 3 seconds before synthesis...');
  await new Promise(resolve => setTimeout(resolve, 3000)); // 3 second cooldown

  console.log('\n✅ All agents complete. Synthesizing itinerary...\n');

  // Step 3: Concierge synthesizes everything into a final itinerary
  const synthesisPrompt = `
User's original request: "${userRequest}"
Trip parameters: ${JSON.stringify(tripParams)}

SAFETY & PRECAUTION REPORT:
${safetyReport}

LOCAL EXPERIENCE REPORT:
${experienceReport}

LOGISTICS & TRANSIT REPORT:
${logisticsReport}

BUDGET & FINANCE REPORT:
${budgetReport}

CRITICAL FORMATTING RULES - FOLLOW EXACTLY:
1. Use bullet points with HYPHENS (-) for ALL lists - NEVER use asterisks (*)
2. Use bold (**text**) ONLY for main section headers (e.g., ## Day 1, ### Morning)
3. DO NOT use bold for regular text, activities, or descriptions
4. DO NOT use asterisks (*) anywhere in the document
5. Keep formatting minimal and clean - focus on readability
6. Structure: Overview, Safety Notes, Day-by-Day Itinerary (with time blocks), Logistics Summary, Budget Breakdown, Packing Tips
7. Use proper heading hierarchy: # for title, ## for days, ### for time periods
8. Write in a warm, helpful travel-guide tone
9. Ensure all dates are in the future (trip is for ${tripParams.startDate})

Create the itinerary now:
  `;

  // Retry logic for synthesis (in case of temporary errors)
  let finalItinerary;
  let retryCount = 0;
  const maxRetries = 3;
  
  while (retryCount < maxRetries) {
    try {
      finalItinerary = await genAI.models.generateContent({
        model: MODEL_NAME,
        systemInstruction: CONCIERGE_INSTRUCTION,
        contents: [{ role: 'user', parts: [{ text: synthesisPrompt }] }]
        // Removed tools/search grounding - not needed for synthesis
      });
      break; // Success, exit retry loop
    } catch (err) {
      retryCount++;
      const errorMsg = err.message || JSON.stringify(err);
      const is503 = errorMsg.includes('503') || errorMsg.includes('UNAVAILABLE') || errorMsg.includes('high demand');
      const is429 = errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED') || errorMsg.includes('quota');
      
      if ((is503 || is429) && retryCount < maxRetries) {
        // Longer wait times: 10s, 20s, 40s (exponential backoff with longer base)
        const waitTime = Math.pow(2, retryCount) * 10000;
        console.log(`⚠️  ${is429 ? 'Quota limit hit' : 'Model temporarily unavailable'}. Retrying in ${waitTime/1000}s... (Attempt ${retryCount}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      } else {
        console.error('❌ Final synthesis failed:', errorMsg);
        throw err; // Re-throw if not 503/429 or max retries reached
      }
    }
  }

  const itineraryText = finalItinerary.candidates[0].content.parts
    .filter(p => p.text)
    .map(p => p.text)
    .join('\n');

  // Step 4: Save itinerary via Filesystem MCP
  console.log('💾 Saving itinerary via Filesystem MCP...');
  const filename = `itinerary-${tripParams.destination.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.md`;
  
  try {
    await writeItinerary(filename, itineraryText);
    console.log(`✅ File saved successfully: ${filename}`);
  } catch (saveErr) {
    console.error('❌ Failed to save itinerary:', saveErr.message);
    throw saveErr;
  }

  // Step 5: Schedule trip via Calendar
  console.log('📅 Scheduling trip via Calendar...');
  try {
    await scheduleTrip({
      title: `Trip to ${tripParams.destination}`,
      start_date: tripParams.startDate,
      end_date: tripParams.endDate
    });
    console.log('✅ Trip scheduled successfully');
  } catch (calErr) {
    console.warn('⚠️  Calendar scheduling failed:', calErr.message);
    // Don't throw - calendar is optional
  }

  return { itinerary: itineraryText, filename, tripParams };
}
