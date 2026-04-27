// Declaration for native Gemini search grounding
export const webSearchDeclaration = {
  googleSearch: {} // This enables Google Search Grounding natively in Gemini
};

// No executor needed — Gemini handles this internally
// When included in tools array as { googleSearch: {} }, Gemini automatically
// retrieves real-time web data and cites sources in the response
export const webSearchExecutor = null;
