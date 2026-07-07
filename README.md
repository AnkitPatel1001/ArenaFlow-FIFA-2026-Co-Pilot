# ArenaFlow 2026: AI-Powered FIFA World Cup Stadium Operations & Fan Co-Pilot

ArenaFlow 2026 is a GenAI-enabled stadium operations and fan experience platform designed for the FIFA World Cup 2026. The solution leverages Generative AI and real-time heuristics to optimize crowd control, wayfinding, accessibility, translation, safety, and sustainability.

---

## 🏆 Chosen Vertical & Persona Focus

This solution targets two crucial personas to elevate the tournament experience:
1. **The Fan (Fan Hub)**: Enhances multilingual accessibility, navigation, and green sustainability goals.
2. **The Operations Staff & Volunteers (Staff Incident Desk)**: Optimizes real-time safety, resource allocation, and instant incident response.

---

## 🌟 Key Features

### 1. GenAI Stadium Chatbot (Multilingual)
*   **Concierge Assistance**: A multilingual chat interface supporting English, Spanish, and French.
*   **Intelligent Intent Mapping**: Automatically matches complex, natural queries (e.g., about gates, accessible paths, food menu, transport, restrooms) to provide localized and helpful responses.
*   **Translation Desk**: Real-time cross-language translation simulator to help fans interact with volunteers.

### 2. Wayfinding & Crowd Density heatmaps
*   **Interactive Stadium Map**: High-fidelity visual layout showing real-time entry gate queues, transit lines, and concession congestion levels.
*   **AI Direct Routing Tips**: GenAI parses density levels and automatically prompts fans to redirect to faster entry points (e.g., Gate C) or less crowded restrooms (e.g., Level 1, Sec 118).

### 3. Staff Incident Dispatch Center
*   **Natural Language Logging**: Volunteers and staff can type issues in plain language (e.g., *"Medical emergency near section 102, a fan fainted"*).
*   **GenAI Parser**: Extracts category (Medical, Security, Facilities), severity (Low, Medium, High, Critical), location, dispatches the ideal team, and generates a custom step-by-step resolution checklist.
*   **Task Checkpoint Tracking**: Active checklist monitoring allows staff to check off tasks in real-time before resolving the incident.

### 4. Eco Sustainability Tracker
*   **Green Fan Rewards**: Log actions like recycling plastic, composting food waste, public transit commutes, and reusable cups.
*   **AI Vision Simulation**: Mock AI vision scanner verifies logs to grant eco-points.
*   **Stadium Leaderboard**: Promotes competitive, green behavior through active ranking tables.

---

## 🛠️ Technology Stack

*   **Frontend**: React (v19), TypeScript, Vite
*   **Icons**: Lucide React
*   **Styling**: Premium Vanilla CSS (Obsidian glassmorphism, responsive grids, custom scanner keyframes)
*   **Automated Tests**: Node.js, `tsx` runner, Node Assertions

---

## 🚀 How to Run the Project

### 1. Installation
Clone the repository and install all dependencies:
```bash
npm install
```

### 2. Run Development Server
Launch the local dev environment:
```bash
npm run dev
```

### 3. Build for Production
Bundle CSS and JavaScript assets:
```bash
npm run build
```

### 4. Run Automated Tests
Execute our 5-part integration test suite to validate the AI engine:
```bash
npm run test
```

---

## 🧪 AI Evaluation & Test Coverage

ArenaFlow includes a robust automated test suite in `tests/aiEngine.test.ts` to validate the NLP intelligence layer:
1.  **Test Case 1**: Verifies correct classification of high-priority medical incidents.
2.  **Test Case 2**: Verifies extraction of facilities maintenance spills, locations, and safety tasks.
3.  **Test Case 3**: Verifies crowd safety/security altercation classifications.
4.  **Test Case 4**: Validates English, Spanish, and French language chat routing.
5.  **Test Case 5**: Checks points distribution and validation checks for the Eco Tracker.

---

## 📝 Design Assumptions & Logic

*   **Simulated GenAI Models**: Instead of making calls that require internet keys, the core `AIEngine.ts` contains simulated LLM rules. These parse natural text, map keywords, and produce deterministic outputs matching the expected shape of a live Gemini API, allowing clean local testing.
*   **Stadium Boundaries**: Layout nodes are modeled on MetLife Stadium (USA venue) but easily scale to other host arenas.
