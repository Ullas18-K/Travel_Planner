# Quick Setup Guide

## 1. Install Dependencies
```bash
cd travel-planner
npm install
```

## 2. Get Your API Keys

### Gemini API Key (Required)
1. Go to [https://aistudio.google.com](https://aistudio.google.com)
2. Click "Get API Key"
3. Create a new API key
4. Copy the key

### ExchangeRate API Key (Required)
1. Go to [https://www.exchangerate-api.com](https://www.exchangerate-api.com)
2. Click "Get Free Key"
3. Sign up with your email
4. Copy the API key from your dashboard

### OpenCage Geocoding API Key (Required)
1. Go to [https://opencagedata.com](https://opencagedata.com)
2. Click "Sign Up" (free tier: 2,500 requests/day)
3. Verify your email
4. Copy the API key from your dashboard

### Google Maps API Key (Optional)
1. Go to [https://console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project
3. Enable "Maps JavaScript API" and "Directions API"
4. Create credentials → API Key
5. Copy the key

## 3. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` file:
```env
GEMINI_API_KEY=your_gemini_key_here
EXCHANGERATE_API_KEY=your_exchangerate_key_here
OPENCAGE_API_KEY=your_opencage_key_here
GOOGLE_MAPS_API_KEY=your_google_maps_key_here  # Optional
```

## 4. Run the Application
```bash
npm start
```

## 5. Test with Sample Prompt
When prompted, enter:
```
Plan a 7-day trip to Tokyo in August 2025 for 2 people with a budget of ₹2,00,000
```

## Troubleshooting

### Error: "Cannot find module '@google/genai'"
**Solution**: Run `npm install` again

### Error: "GEMINI_API_KEY is not defined"
**Solution**: 
1. Check that `.env` file exists in the `travel-planner` directory
2. Ensure there are no spaces around the `=` sign
3. Restart the application after editing `.env`

### Warning: "MCP server initialization failed"
**Solution**: This is normal! MCP servers are optional. The system will continue working with fallback behavior.

### Error: "Could not parse trip details"
**Solution**: Make sure your prompt includes:
- Destination city and country
- Travel dates (month/year or specific dates)
- Number of travelers
- Budget with currency

**Good prompt**: "Plan a 5-day trip to Paris, France in June 2025 for 2 people with a budget of $3000"

**Bad prompt**: "I want to travel somewhere nice"

## Expected Output

The application will:
1. Parse your travel request
2. Run 4 specialized AI agents in parallel
3. Generate a comprehensive itinerary
4. Save it to `outputs/itinerary-[destination]-[timestamp].md`
5. Display the itinerary in your terminal

## Next Steps

- Check the `outputs/` folder for your saved itinerary
- Try different destinations and budgets
- Modify agent prompts in `src/agents/` to customize behavior
- Add new tools in `src/tools/` for additional functionality

---

**Need help?** Check the main README.md for detailed documentation.
