// src/pages/Outbound.jsx
import { useState, useEffect } from "react";
import { Card, Avatar, Spinner, ErrorMsg } from "../components/UI";
import { fetchOutboundCalls } from "../api/callohm";
import { Search, PhoneOutgoing } from "lucide-react";

const MOCK_OUTBOUND = [
  { id:1, to:"+918186878842", from:"+919876543210", duration:"5:20", time:"11:30 AM", date:"19 May 2026", status:"completed", agent:"Sales Bot"   },
  { id:2, to:"+918919568249", from:"+919876543210", duration:"3:10", time:"10:05 AM", date:"19 May 2026", status:"completed", agent:"Support Bot" },
  { id:3, to:"+91637614657",  from:"+919876543210", duration:"0:45", time:"09:00 AM", date:"18 May 2026", status:"no-answer",  agent:"Outreach Bot" },
];

export default function Outbound({ agentId }) {
  const [calls, setCalls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadCalls();
  }, [agentId]);

  const loadCalls = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchOutboundCalls("today", agentId);
      setCalls(data.calls || []);
    } catch (e) {
      setError(e.message || "Failed to load outbound calls");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorMsg msg={error} onRetry={loadCalls} />;

  const filtered = calls.filter(c =>
    c.to.includes(search) || c.agent.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ padding:"clamp(16px, 4vw, 24px)" }}>
      <div style={{ marginBottom:16 }}>
        <h1 style={{ margin:0, fontSize:20, fontWeight:700, color:"var(--text)" }}>Outbound Calls</h1>
        <p style={{ margin:"4px 0 0 0", fontSize:12, color:"var(--muted)" }}>
          Track AI-initiated outgoing calls and campaigns.
        </p>
      </div>

      <div style={{ 
        flex:1, minWidth:220, background:"var(--surface)", border:"1px solid var(--border)",
        borderRadius:10, padding:"10px 14px", display:"flex", alignItems:"center", gap:10,
        maxWidth:400, marginBottom:14
      }}>
        <Search size={16} color="var(--muted)" />
        <input 
          placeholder="Search by number or agent..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            flex:1, border:"none", background:"transparent", outline:"none",
            fontSize:13, color:"var(--text)", fontFamily:"inherit"
          }}
        />
      </div>

      <Card>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ 
                borderBottom:"2px solid var(--border)",
                fontSize:11, color:"var(--muted)", fontWeight:700,
                textTransform:"uppercase", letterSpacing:"0.08em"
              }}>
                <th style={{ padding:"14px 16px", textAlign:"left", width:60 }}></th>
                <th style={{ padding:"14px 16px", textAlign:"left" }}>To</th>
                <th style={{ padding:"14px 16px", textAlign:"left" }}>Agent</th>
                <th style={{ padding:"14px 16px", textAlign:"left" }}>Duration</th>
                <th style={{ padding:"14px 16px", textAlign:"left" }}>Time</th>
                <th style={{ padding:"14px 16px", textAlign:"left" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(call => (
                <tr key={call.id} style={{ borderBottom:"1px solid var(--border)" }} className="fade-slide">
                  <td style={{ padding:"14px 16px", textAlign:"center" }}>
                    <div style={{
                      width:36, height:36, borderRadius:"50%", background:"#e6f1fb",
                      display:"flex", alignItems:"center", justifyContent:"center"
                    }}>
                      <PhoneOutgoing size={16} color="#185fa5" />
                    </div>
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:13, fontWeight:600, color:"var(--text)", fontFamily:"var(--mono)" }}>
                    {call.to}
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:13, color:"var(--muted)" }}>
                    {call.agent}
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:13, color:"var(--muted)" }}>
                    {call.duration}
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:13, color:"var(--muted)" }}>
                    {call.time} · {call.date}
                  </td>
                  <td style={{ padding:"14px 16px" }}>
                    <span style={{
                      padding:"3px 10px", borderRadius:100, fontSize:11, fontWeight:600,
                      background: call.status === "completed" ? "#e8f5e9" : "#fff8e1",
                      color: call.status === "completed" ? "#2e7d32" : "#f57c00"
                    }}>
                      {call.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
