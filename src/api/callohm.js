// ============================================================
//  src/api/callohm.js
//  All API calls go here.
// ============================================================

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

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

export const fetchCalls = async (date, agentId) => {
  try {
    const STATIC_KEY = import.meta.env.VITE_STATIC_KEY_REALESTATE;
    const configuredAgentId = import.meta.env.VITE_ELEVENLABS_AGENT_ID_CONTACTS;
    if (!STATIC_KEY || !configuredAgentId) throw new Error('Missing env vars');

    const response = await fetch(`https://api.elevenlabs.io/v1/convai/conversations?agent_id=${configuredAgentId}&page_size=50`, {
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
          transcript: c.transcript || '',
          agentId: configuredAgentId
        }))
      };
    }
  } catch (e) {
    console.warn('ElevenLabs calls fetch failed:', e);
  }
  const qs = new URLSearchParams({ date });
  if (agentId) qs.set('agentId', agentId);
  return get(`/calls?${qs.toString()}`);
};

// ─── Leads ────────────────────────────────────────────────
export const fetchLeads = (agentId) => {
  const qs = new URLSearchParams();
  if (agentId) qs.set('assigned_to', agentId);
  const qsStr = qs.toString();
  return get(qsStr ? `/leads?${qsStr}` : '/leads').then(d => d.data || d);
};
export const updateLeadStage = (id, stage) => post(`/leads/${id}/stage`, { stage });

// ─── Analytics ────────────────────────────────────────────
export const fetchAnalytics = (range = "month", agentId) => {
  const qs = new URLSearchParams({ range });
  if (agentId) qs.set('agentId', agentId);
  return get(`/analytics?${qs.toString()}`).then(d => d.data || d);
};

// ─── AI Chat ──────────────────────────────────────────────
export const sendChatMessage = (message, history) =>
  post("/chat", { message, history });

// ─── Dashboard summary ────────────────────────────────────
export const fetchSummary = (agentId) => {
  const qs = new URLSearchParams();
  if (agentId) qs.set('agentId', agentId);
  const qsStr = qs.toString();
  return get(qsStr ? `/dashboard/summary?${qsStr}` : '/dashboard/summary');
};

// ─── Contacts ────────────────────────────────────────────
export const fetchContacts = () => get("/contacts");
export const createContact = (data) => post("/contacts", data);
export const updateContact = (id, data) => post(`/contacts/${id}`, data);
export const deleteContact = (id) => post(`/contacts/${id}/delete`, {});

// ─── Phone Numbers ──────────────────────────────────────
export const fetchPhoneNumbers = () => get("/phone-numbers");
export const addPhoneNumber = (data) => post("/phone-numbers", data);

export const downloadContactTemplate = () => `${BASE_URL}/contacts/template`;
export const downloadPhoneTemplate = () => `${BASE_URL}/phone-numbers/template`;
export const uploadContacts = (file) => {
  const form = new FormData();
  form.append('file', file);
  return fetch(`${BASE_URL}/contacts/upload`, {
    method: 'POST',
    headers: { Authorization: headers()['Authorization'] || '' },
    body: form,
  }).then(async r => {
    const text = await r.text();
    if (!r.ok) throw new Error(`Upload failed ${r.status}: ${text}`);
    return JSON.parse(text);
  });
};
export const uploadPhoneNumbers = (file) => {
  const form = new FormData();
  form.append('file', file);
  return fetch(`${BASE_URL}/phone-numbers/upload`, {
    method: 'POST',
    headers: { Authorization: headers()['Authorization'] || '' },
    body: form,
  }).then(async r => {
    const text = await r.text();
    if (!r.ok) throw new Error(`Upload failed ${r.status}: ${text}`);
    return JSON.parse(text);
  });
};
export const updatePhoneNumber = (id, data) => post(`/phone-numbers/${id}`, data);
export const deletePhoneNumber = (id) => post(`/phone-numbers/${id}/delete`, {});

// ─── Inbound Calls ──────────────────────────────────────
export const fetchInboundCalls = (date, agentId) => {
  const qs = new URLSearchParams({ date });
  if (agentId) qs.set('agentId', agentId);
  return get(`/inbound?${qs.toString()}`);
};
export const transferCall = (callId, data) => post(`/plivo/call/${callId}/transfer`, data);

// ─── Outbound Calls ─────────────────────────────────────
export const fetchOutboundCalls = (date, agentId) => {
  const qs = new URLSearchParams({ date });
  if (agentId) qs.set('agentId', agentId);
  return get(`/outbound?${qs.toString()}`);
};
export const initiateOutboundCall = (data) => post("/outbound/call", data);

// ─── Mock fallbacks (used when API_URL is not set) ────────
export const MOCK_MODE = !import.meta.env.VITE_API_BASE_URL;