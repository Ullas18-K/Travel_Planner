import readline from 'readline';
import dotenv from 'dotenv';
import { planTrip } from './orchestrator.js';

dotenv.config();

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

console.log('╔════════════════════════════════════════╗');
console.log('║         AI Travel Planner              ║');
console.log('║      Multi-Agent Gemini System         ║');
console.log('╚════════════════════════════════════════╝\n');
console.log('Tell me about your trip! Include destination, dates, and budget.\n');
console.log('Example: "Plan a 7-day trip to Tokyo in August 2026 for 2 people with a budget of ₹2,00,000"\n');

rl.question('Your travel request: ', async (input) => {
  rl.close();
  try {
    const { itinerary, filename } = await planTrip(input);
    console.log('\n' + '═'.repeat(60));
    console.log(itinerary);
    console.log('═'.repeat(60));
    console.log(`\n✅ Itinerary saved to: outputs/${filename}`);
    
    // Exit cleanly after successful completion
    process.exit(0);
  } catch (err) {
    console.error('\n❌ Error:', err.message);
    process.exit(1);
  }
});
