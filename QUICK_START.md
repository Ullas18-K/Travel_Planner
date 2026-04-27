# ⚡ Quick Start - 5 Minutes to Your First Itinerary

## Step 1: Install (30 seconds)
```bash
cd travel-planner
npm install
```

## Step 2: Get Gemini API Key (2 minutes)
1. Open [https://aistudio.google.com](https://aistudio.google.com)
2. Click "Get API Key" → "Create API Key"
3. Copy the key

## Step 3: Get ExchangeRate API Key (1 minute)
1. Open [https://www.exchangerate-api.com](https://www.exchangerate-api.com)
2. Click "Get Free Key" → Enter email
3. Check email → Copy key from dashboard

## Step 4: Get OpenCage API Key (1 minute)
1. Open [https://opencagedata.com](https://opencagedata.com)
2. Click "Sign Up" → Verify email
3. Copy key from dashboard

## Step 5: Configure (30 seconds)
```bash
cp .env.example .env
```

Edit `.env`:
```env
GEMINI_API_KEY=paste_your_gemini_key_here
EXCHANGERATE_API_KEY=paste_your_exchangerate_key_here
OPENCAGE_API_KEY=paste_your_opencage_key_here
```

## Step 6: Run! (30 seconds)
```bash
npm start
```

When prompted, enter:
```
Plan a 7-day trip to Tokyo in August 2025 for 2 people with a budget of ₹2,00,000
```

## ✅ Done!

Your itinerary will be:
- Displayed in the terminal
- Saved to `outputs/itinerary-tokyo-[timestamp].md`

---

## 🎯 Sample Prompts to Try

**Budget Trip**
```
Plan a 5-day budget trip to Bali for 2 people with ₹80,000
```

**Luxury Trip**
```
Plan a 10-day luxury trip to Paris for 2 people with $5,000
```

**Family Trip**
```
Plan a 7-day family trip to Dubai for 4 people in December with ₹3,00,000
```

**Adventure Trip**
```
Plan a 14-day adventure trip to New Zealand for 2 people with ₹4,00,000
```

---

## 🐛 Common Issues

### "Cannot find module"
**Fix**: Run `npm install` again

### "GEMINI_API_KEY is not defined"
**Fix**: 
1. Check `.env` file exists
2. No spaces around `=` sign
3. Restart application

### "MCP server initialization failed"
**Fix**: This is normal! MCP servers are optional. System continues working.

---

## 📁 Where to Find Your Itinerary

Check the `outputs/` folder:
```
travel-planner/
└── outputs/
    └── itinerary-tokyo-1234567890.md  ← Your itinerary here!
```

---

## 🎨 Customize Your Experience

### Change Agent Behavior
Edit files in `src/agents/`:
- `precautionAgent.js` - Modify safety assessment logic
- `experienceAgent.js` - Change attraction recommendations
- `logisticsAgent.js` - Adjust flight/hotel search
- `budgetAgent.js` - Modify cost calculations

### Add New Tools
Create new files in `src/tools/`:
1. Define declaration schema
2. Implement executor function
3. Export from `src/tools/index.js`
4. Add to agent's allowed tools

### Add New Agents
Create new file in `src/agents/`:
1. Define system instruction
2. Choose allowed tools
3. Implement agent logic
4. Call from orchestrator

---

## 📚 Full Documentation

- **README.md** - Complete system documentation
- **SETUP.md** - Detailed setup instructions
- **IMPLEMENTATION_NOTES.md** - Technical implementation details

---

**Happy Travel Planning! 🌍✈️**
