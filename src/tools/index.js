import { timeDateDeclaration, timeDateExecutor } from './timeDate.js';
import { currencyConverterDeclaration, currencyConverterExecutor } from './currencyConverter.js';
import { geocodingDeclaration, geocodingExecutor } from './geocoding.js';
import { calculatorDeclaration, calculatorExecutor } from './calculator.js';

// Function declarations for Gemini's functionDeclarations array
export const allFunctionDeclarations = [
  timeDateDeclaration,
  currencyConverterDeclaration,
  geocodingDeclaration,
  calculatorDeclaration
];

// Map function names to their executor functions
export const toolExecutors = {
  get_current_datetime: timeDateExecutor,
  convert_currency: currencyConverterExecutor,
  geocode_location: geocodingExecutor,
  calculate: calculatorExecutor
};

// Google Search Grounding config (used separately)
export const searchGroundingTool = { googleSearch: {} };
