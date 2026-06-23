# 🏢 Callohm AI Dashboard
### Real Estate Voice Bot Dashboard — React App

---

## 📋 What's Inside

| Page | What it shows |
|------|--------------|
| Overview | Key metrics, recent calls, lead donut chart, weekly bar chart |
| Call logs | Filterable call list (Hot / Warm / Cold / Closed) |
| Pipeline | 4-column kanban: New → Interested → Site Visit → Closed |
| Analytics | Monthly trends, calls by locality, property type breakdown |
| AI assistant | Chat interface connected to your voice bot API |
| Settings | Configure API URL and auth token |

---

## ⚡ Quick Start (Step-by-Step)

### Step 1 — Install Node.js

1. Go to **https://nodejs.org**
2. Download the **LTS version** (green button)
3. Run the installer — click Next, Next, Finish
4. Verify by opening Terminal / Command Prompt and typing:
   ```
   node --version
   ```
   You should see something like `v20.x.x`

---

### Step 2 — Get the project files

**Option A — Download the ZIP**
1. Download and unzip `callohm-dashboard.zip`
2. Open Terminal and navigate to the folder:
   ```
   cd callohm-dashboard
   ```

**Option B — If you have Git**
```bash
git clone https://github.com/your-repo/callohm-dashboard.git
cd callohm-dashboard
```

---

### Step 3 — Install dependencies

Inside the `callohm-dashboard` folder, run:
```bash
npm install
```

This downloads React, Recharts, React Router and all other packages.
It takes 1–2 minutes. You'll see a `node_modules` folder appear.

---

### Step 4 — Configure your API (optional)

1. Copy the example env file:
   ```bash
   # Windows:
   copy .env.example .env

   # Mac / Linux:
   cp .env.example .env
   ```

2. Open `.env` in any text editor (Notepad, VS Code)

3. Fill in your Callohm API URL:
   ```
   REACT_APP_API_URL=https://your-callohm-api.com/api
   ```

> **Skip this step** to run in demo mode with mock data — fully functional, no API needed.

---

### Step 5 — Start the app

```bash
npm start
```

The dashboard opens automatically at **http://localhost:3000**

---

## 🔌 Connecting Your Real API

Edit `src/api/callohm.js` and match these endpoint paths to your backend:

| Function | Default path | What it fetches |
|----------|-------------|----------------|
| `fetchSummary()` | `GET /dashboard/summary` | Metrics for today |
| `fetchCalls(date)` | `GET /calls?date=today` | Call log list |
| `fetchLeads()` | `GET /leads` | All leads |
| `fetchAnalytics(range)` | `GET /analytics?range=month` | Charts data |
| `sendChatMessage(msg)` | `POST /chat` | AI chat reply |

**Expected response shapes** are documented at the top of each function in `callohm.js`.

### Authentication

The app reads a JWT from `localStorage.callohm_token`.  
To set it: go to **Settings** page and paste your token, or set it programmatically:
```js
localStorage.setItem("callohm_token", "your_jwt_here");
```

---

## 🏗️ Project Structure

```
callohm-dashboard/
├── public/
│   └── index.html
├── src/
│   ├── api/
│   │   ├── callohm.js      ← All API calls (edit endpoints here)
│   │   └── mockData.js     ← Demo data (shown when API_URL is empty)
│   ├── components/
│   │   ├── Sidebar.jsx     ← Left navigation
│   │   └── UI.jsx          ← Shared: Avatar, Card, MetricCard, etc.
│   ├── hooks/
│   │   └── useData.js      ← Data-fetching hooks (auto mock ↔ real)
│   ├── pages/
│   │   ├── Overview.jsx
│   │   ├── Calls.jsx
│   │   ├── Pipeline.jsx
│   │   ├── Analytics.jsx
│   │   ├── Chat.jsx
│   │   └── Settings.jsx
│   ├── App.jsx             ← Routes + layout
│   ├── index.css           ← Theme variables (light + dark mode)
│   └── index.js            ← Entry point
├── .env.example
└── package.json
```

---

## 🚀 Deploy to Production

### Option A — Netlify (easiest, free)
1. Run `npm run build`
2. Go to **https://netlify.com** → drag the `build/` folder onto the deploy area
3. Set environment variable `REACT_APP_API_URL` in Netlify → Site settings → Environment

### Option B — Vercel
```bash
npm install -g vercel
vercel
```
Set `REACT_APP_API_URL` in the Vercel project settings.

### Option C — Your own server
```bash
npm run build
# Copy the build/ folder to your server and serve it with nginx or Apache
```

---

## ❓ Troubleshooting

| Problem | Fix |
|---------|-----|
| `npm: command not found` | Reinstall Node.js from nodejs.org |
| `npm install` fails | Delete `node_modules` folder and run again |
| Blank screen | Open browser console (F12) and share the error |
| API not connecting | Check `.env` has no spaces around `=`, restart `npm start` after editing |
| CORS error in console | Ask your backend team to allow `http://localhost:5173` |

---

## 🛠 Tech Stack

- **React 18** — UI framework
- **React Router 6** — page routing
- **Recharts** — charts (bar, line, pie, donut)
- **DM Sans** — typography
- CSS variables — automatic dark mode

---

*Built for Callohm real estate AI voice bot platform.*
