// ============================================================
//  src/api/callohm.js
//  All API calls go here. Replace BASE_URL and endpoints
//  with your real Callohm / voice-bot backend URLs.
// ============================================================

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

// Helper: attach auth header if you use an API key or JWT
function headers() {
  const token = localStorage.getItem("callohm_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function get(path) {
  const res = await fetch(`${BASE_URL}${path}`, { headers: headers() });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

async function post(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

// ─── Calls ────────────────────────────────────────────────
// Expected shape: { calls: [{ id, name, phone, type, area, budget, duration, time, status, transcript }] }
function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getStatus(c) {
  if (c.call_successful?.score > 0.7) return 'hot';
  if (c.call_successful?.score > 0.4) return 'warm';
  if (c.call_successful?.score > 0.2) return 'cold';
  return 'completed';
}

export const fetchCalls = async (date) => {
  try {
    const STATIC_KEY = import.meta.env.VITE_STATIC_KEY_REALESTATE;
    const agentId = import.meta.env.VITE_ELEVENLABS_AGENT_ID_CONTACTS;
    if (!STATIC_KEY || !agentId) throw new Error('Missing env vars');
    
    // Try ElevenLabs conversations API first
    const response = await fetch(`https://api.elevenlabs.io/v1/convai/conversations?agent_id=${agentId}&page_size=50`, {
      headers: {
        'xi-api-key': STATIC_KEY,
        'Accept': 'application/json'
      }
    });
    if (response.ok) {
      const data = await response.json();
      const conversations = data?.conversations || [];
      return {
        calls: conversations.map(c => ({
          id: c.conversation_id || c.id,
          name: c.name || 'Unknown',
          initials: (c.name || 'U').substring(0, 2).toUpperCase(),
          color: 'blue',
          type: 'Voice',
          area: c.phone_number || 'Inbound',
          budget: '',
          duration: formatDuration(c.duration_seconds || 0),
          time: formatTime(c.created_at),
          status: getStatus(c),
          transcript: c.transcript || ''
        }))
      };
    }
  } catch (e) {
    console.warn('ElevenLabs calls fetch failed:', e);
  }
  // Fallback to mock
  return get(`/calls?date=${date}`);
};

// ─── Leads ────────────────────────────────────────────────
// Expected shape: { leads: [{ id, name, phone, status, property, budget, stage, assignedTo }] }
export const fetchLeads = () => get("/leads");
export const updateLeadStage = (id, stage) => post(`/leads/${id}/stage`, { stage });

// ─── Analytics ────────────────────────────────────────────
// Expected shape: { totalCalls, avgDuration, conversions, hotLeads, weeklyData, monthlyData, byLocality, byType }
export const fetchAnalytics = (range = "month") => get(`/analytics?range=${range}`);

// ─── AI Chat ──────────────────────────────────────────────
// Sends a user message to your voice bot's chat endpoint
// Expected shape: { reply: "string" }
export const sendChatMessage = (message, history) =>
  post("/chat", { message, history });

// ─── Dashboard summary ────────────────────────────────────
export const fetchSummary = () => get("/dashboard/summary");

// ─── Mock fallbacks (used when API_URL is not set) ────────
export const MOCK_MODE = !import.meta.env.VITE_API_BASE_URL;