# 🌍 AI Travel Planner — Multi-Agent System

A production-quality Node.js travel planning system powered by Google's Gemini AI, implementing Agent-to-Agent (A2A) orchestration with five specialized AI agents, native function calling tools, and Model Context Protocol (MCP) integrations.

---

## 🏗️ System Architecture

This system implements a **hierarchical multi-agent architecture** where a Concierge Agent orchestrates four specialized sub-agents, each with restricted tool access and focused responsibilities.

### Agent Hierarchy

```
┌─────────────────────────────────────────────────────────┐
│                  CONCIERGE AGENT                        │
│         (Master Orchestrator + Synthesizer)             │
└────────────────┬────────────────────────────────────────┘
                 │
        ┌────────┴────────┐
        │  Delegates to:  │
        └────────┬────────┘
                 │
    ┌────────────┼────────────┬────────────┐
    │            │            │            │
┌───▼───┐   ┌───▼───┐   ┌───▼───┐   ┌───▼───┐
│ 🛡️    │   │ 🎭    │   │ ✈️     │   │ 💰    │
│Safety │   │Experi-│   │Logis- │   │Budget │
│Agent  │   │ence   │   │tics   │   │Agent  │
│       │   │Agent  │   │Agent  │   │       │
└───────┘   └───────┘   └───────┘   └───────┘
```

### Agent Roles & Tool Access

| Agent | Responsibility | Tools | MCP Servers |
|-------|---------------|-------|-------------|
| **Precaution Agent** | Safety assessment, travel advisories, weather | `get_current_datetime` | Weather MCP, Advisory API |
| **Experience Agent** | Local attractions, restaurants, events | `geocode_location`, Google Search | None |
| **Logistics Agent** | Flights, hotels, transit options | `geocode_location`, Google Search | Maps MCP |
| **Budget Agent** | Cost estimation, currency conversion | `convert_currency`, `calculate` | None |
| **Concierge Agent** | Orchestration, synthesis, final itinerary | Google Search | Filesystem MCP, Calendar MCP |

### A2A (Agent-to-Agent) Flow

1. **User Input** → Concierge Agent parses request
2. **Parallel Delegation** → Concierge spawns 3 agents simultaneously (Safety, Experience, Logistics)
3. **Sequential Delegation** → Budget Agent runs after Logistics (needs cost data)
4. **Synthesis** → Concierge combines all reports into cohesive itinerary
5. **Persistence** → Saves to disk via Filesystem MCP, schedules via Calendar MCP

---

## 🛠️ Tech Stack

| Component | Technology | Version |
|-----------|-----------|---------|
| Runtime | Node.js | 20+ |
| Language | JavaScript (ESM) | ES2022+ |
| AI Model | Gemini 2.5 Flash | Free Tier |
| AI SDK | `@google/genai` | ^1.0.0 |
| MCP Client | `@modelcontextprotocol/sdk` | ^1.0.0 |
| HTTP Client | `axios` | ^1.7.0 |
| Environment | `dotenv` | ^16.4.0 |

---

## 📋 Prerequisites

### 1. Node.js 20+
```bash
node --version  # Should be v20.0.0 or higher
```

### 2. API Keys (All Free Tiers)

| Service | Purpose | Get Key From | Free Tier |
|---------|---------|--------------|-----------|
| **Gemini API** | AI model access | [aistudio.google.com](https://aistudio.google.com) | Free |
| **ExchangeRate-API** | Currency conversion | [exchangerate-api.com](https://www.exchangerate-api.com) | 1,500 req/month |
| **OpenCage Geocoding** | Location coordinates | [opencagedata.com](https://opencagedata.com) | 2,500 req/day |
| **Google Maps API** | Route calculations (optional) | [console.cloud.google.com](https://console.cloud.google.com) | $200 credit/month |

---

## 🚀 Setup & Running

### Step 1: Clone & Install
```bash
git clone <your-repo-url>
cd travel-planner
npm install
```

### Step 2: Configure Environment
```bash
cp .env.example .env
```

Edit `.env` and add your API keys:
```env
GEMINI_API_KEY=your_actual_gemini_key_here
EXCHANGERATE_API_KEY=your_actual_exchangerate_key_here
OPENCAGE_API_KEY=your_actual_opencage_key_here
GOOGLE_MAPS_API_KEY=your_google_maps_key_here  # Optional
```

### Step 3: Run the Application
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

---

## 📝 Example Test Run

### Input Prompt
```
Plan a 7-day trip to Tokyo in August 2025 for 2 people with a budget of ₹2,00,000
```

### Expected Output Structure
```markdown
# Tokyo Travel Itinerary

## Trip Overview
- Destination: Tokyo, Japan
- Duration: 7 days (August 1-7, 2025)
- Travelers: 2 people
- Budget: ₹2,00,000

## Safety Assessment
- Travel Advisory Level: 1/5 (Very Safe)
- Weather: Summer, 28-32°C, occasional rain
- Visa: Tourist visa required for Indian citizens
- Safety Score: 9/10

## Day-by-Day Itinerary
### Day 1: Arrival & Shibuya
- Morning: Arrive at Narita Airport
- Afternoon: Check into hotel, explore Shibuya Crossing
- Evening: Dinner at Ichiran Ramen (¥1,000/person)

[... detailed daily plans ...]

## Logistics Summary
- Flights: Delhi → Tokyo (₹45,000/person round-trip)
- Hotel: Mid-range hotel in Shinjuku (₹6,000/night)
- Local Transit: JR Pass 7-day (₹18,000/person)

## Budget Breakdown
| Category | Cost (INR) |
|----------|-----------|
| Flights | ₹90,000 |
| Accommodation | ₹42,000 |
| Food | ₹35,000 |
| Activities | ₹20,000 |
| Transit | ₹36,000 |
| **Total** | **₹2,23,000** |

⚠️ Over budget by ₹23,000. Suggestions: ...

## Packing Tips
- Light summer clothing
- Umbrella for rain
- Power adapter (Type A/B)
```

---

## 🔌 MCP Servers Used

| MCP Server | NPM Package | Purpose | Status |
|------------|-------------|---------|--------|
| **Weather** | `@modelcontextprotocol/server-weather` | 7-day weather forecasts | ✅ Active |
| **Filesystem** | `@modelcontextprotocol/server-filesystem` | Save itineraries to disk | ✅ Active |
| **Maps** | `@modelcontextprotocol/server-google-maps` | Route calculations | ⚠️ Optional |
| **Calendar** | `@modelcontextprotocol/server-memory` | Trip scheduling (demo) | ✅ Active |
| **Advisory** | Custom REST wrapper | Travel safety advisories | ✅ Active |

---

## 🧩 Native Function Calling Tools

| Tool | Function Name | Purpose | Used By |
|------|--------------|---------|---------|
| **Time/Date** | `get_current_datetime` | Current date/time in any timezone | Precaution Agent |
| **Currency** | `convert_currency` | Live exchange rates | Budget Agent |
| **Geocoding** | `geocode_location` | City → lat/lng coordinates | Experience, Logistics |
| **Calculator** | `calculate` | Safe math expression evaluator | Budget Agent |
| **Web Search** | Google Search Grounding | Real-time web data | Experience, Logistics, Concierge |

---

## 🏛️ Architecture Decision Notes

### Why `@google/genai` SDK?
- **Official Google SDK** for Gemini models (not third-party)
- **Native function calling** support with proper schema validation
- **Google Search Grounding** built-in (no external search API needed)
- **Streaming support** for future enhancements
- **Type-safe** with full TypeScript definitions

### Why Agent-to-Agent (A2A) Pattern?
- **Separation of concerns**: Each agent has a single, well-defined responsibility
- **Tool isolation**: Agents only access tools relevant to their domain (security best practice)
- **Parallel execution**: Independent agents run concurrently for speed
- **Maintainability**: Easy to add/modify agents without affecting others
- **Testability**: Each agent can be tested in isolation

### Why MCP Integration?
- **Standardized protocol** for external tool access
- **Community ecosystem** of pre-built servers
- **Separation of AI logic from I/O operations**
- **Easy to swap implementations** (e.g., different weather providers)

---

## 🔒 Error Handling

All agents implement graceful degradation:
- If an MCP server fails to initialize, the agent continues with a warning
- If an API call fails, the agent returns a fallback message
- If tool execution fails, the error is logged and the agent proceeds
- The system never crashes — it always produces an itinerary (even if incomplete)

---

## 📂 Project Structure

```
travel-planner/
├── src/
│   ├── index.js                  # CLI entry point
│   ├── orchestrator.js           # Concierge Agent
│   ├── agents/                   # Specialized agents
│   │   ├── precautionAgent.js
│   │   ├── experienceAgent.js
│   │   ├── logisticsAgent.js
│   │   └── budgetAgent.js
│   ├── tools/                    # Function calling tools
│   │   ├── index.js
│   │   ├── timeDate.js
│   │   ├── currencyConverter.js
│   │   ├── geocoding.js
│   │   └── calculator.js
│   ├── mcp/                      # MCP integrations
│   │   ├── client.js
│   │   ├── weatherMCP.js
│   │   ├── advisoryMCP.js
│   │   ├── filesystemMCP.js
│   │   ├── mapsMCP.js
│   │   └── calendarMCP.js
│   └── utils/                    # Shared utilities
│       ├── geminiClient.js
│       ├── agentRunner.js
│       └── itineraryWriter.js
├── outputs/                      # Generated itineraries
├── package.json
├── .env.example
└── README.md
```

---

## 🧪 Testing

Try these sample prompts:

1. **Budget Trip**: "Plan a 5-day budget trip to Bali for 2 people with ₹80,000"
2. **Luxury Trip**: "Plan a 10-day luxury trip to Paris for 2 people with ₹5,00,000"
3. **Family Trip**: "Plan a 7-day family trip to Dubai for 4 people in December with ₹3,00,000"
4. **Adventure Trip**: "Plan a 14-day adventure trip to New Zealand for 2 people with ₹4,00,000"

---

## 🐛 Troubleshooting

### "GEMINI_API_KEY not found"
- Ensure `.env` file exists in project root
- Check that `GEMINI_API_KEY=...` is set correctly
- Restart the application after editing `.env`

### "MCP server initialization failed"
- MCP servers are optional — the system will continue with warnings
- Ensure `npx` is available: `npx --version`
- Check internet connection (MCP servers are downloaded on-demand)

### "Could not parse trip details"
- Ensure your prompt includes: destination, dates, and budget
- Use clear date formats: "August 2025" or "2025-08-01"
- Specify currency: "₹2,00,000" or "2000 USD"

---

## 📄 License

MIT License - feel free to use this for your internship submission or personal projects!

---

## 🙏 Acknowledgments

- **Google Gemini** for the powerful AI model
- **Anthropic** for the MCP protocol specification
- **Open-Meteo** for free weather data
- **Travel Advisory API** for safety information

---

**Built with ❤️ using Google Gemini and the Model Context Protocol**
