import { useState, useEffect } from "react";
import { Card, Spinner, ErrorMsg } from "../components/UI";
import { getTelephonySettings, setTelephonyEnabled, getConfiguredAgentId } from "../api/agents";

const AGENT_ID = import.meta.env.VITE_ELEVENLABS_AGENT_ID_CONTACTS || getConfiguredAgentId();

export default function Telephony() {
  const [telephony, setTelephony] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');

  const loadTelephony = async () => {
    if (!AGENT_ID) {
      setError('No agent ID configured');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getTelephonySettings(AGENT_ID);
      setTelephony(data);
      setPhoneNumber(data?.phone_number || '');
    } catch (e) {
      setError(e.message || 'Failed to load telephony settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTelephony(); }, []);

  const toggleTelephony = async (enabled) => {
    setSaving(true);
    try {
      const data = await setTelephonyEnabled(AGENT_ID, enabled, phoneNumber || undefined);
      setTelephony(data);
    } catch (e) {
      setError(e.message || 'Failed to update telephony');
    } finally {
      setSaving(false);
    }
  };

  const toggleRecording = async (enabled) => {
    setSaving(true);
    try {
      const data = await setTelephonyEnabled(AGENT_ID, telephony?.enabled, phoneNumber || undefined, enabled);
      setTelephony(data);
    } catch (e) {
      setError(e.message || 'Failed to update recording');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorMsg msg={error} />;

  const enabled = telephony?.enabled || false;
  const recording = telephony?.recording_enabled || false;

  return (
    <div style={{ padding: "clamp(16px, 4vw, 24px)" }}>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "var(--text)" }}>
          Telephony
        </h1>
        <p style={{ margin: "4px 0 0 0", fontSize: 12, color: "var(--muted)" }}>
          Enable phone calls and call recording for your AI agent.
        </p>
      </div>

      <Card>
        <div style={{ padding: 20 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Phone number input */}
            <div>
              <label style={{ 
                fontSize: 12, 
                fontWeight: 600, 
                color: "var(--muted)",
                display: "block", 
                marginBottom: 6,
                textTransform: "uppercase",
                letterSpacing: ".05em"
              }}>
                Phone Number
              </label>
              <input
                className="input"
                value={phoneNumber}
                onChange={e => setPhoneNumber(e.target.value)}
                placeholder="+1 (555) 123-4567"
                style={{ width: "100%" }}
              />
              <div style={{ fontSize: 11, color: "var(--muted)", marginTop: 4 }}>
                Format: +1 (country code) followed by phone number
              </div>
            </div>

            {/* Enable telephony toggle */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text)" }}>
                  Enable Phone Calls
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>
                  Allow callers to reach your agent via phone
                </div>
              </div>
              <button
                onClick={() => toggleTelephony(!enabled)}
                disabled={saving}
                className={`btn ${enabled ? "primary" : ""}`}
                style={{ padding: "8px 16px" }}
              >
                {enabled ? "Enabled" : "Enable"}
              </button>
            </div>

            {/* Recording toggle */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text)" }}>
                  Call Recording
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>
                  Automatically record all inbound calls
                </div>
              </div>
              <button
                onClick={() => toggleRecording(!recording)}
                disabled={saving || !enabled}
                className={`btn ${recording ? "primary" : ""}`}
                style={{ padding: "8px 16px", opacity: !enabled ? 0.5 : 1 }}
              >
                {recording ? "Recording On" : "Recording Off"}
              </button>
            </div>

            {enabled && (
              <div style={{ 
                padding: 12, 
                background: "var(--bg-soft)", 
                borderRadius: 10,
                border: "1px solid var(--border)"
              }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>
                  Status
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ 
                    width: 8, height: 8, borderRadius: "50%",
                    background: "#22c55e"
                  }} />
                  <span style={{ fontSize: 14, color: "var(--text)" }}>
                    {telephony?.phone_number ? `Active: ${telephony.phone_number}` : "Telephony enabled"}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}