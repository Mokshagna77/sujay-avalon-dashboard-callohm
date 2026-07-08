// src/pages/Inbound.jsx
import { useState, useEffect } from "react";
import { Card, Avatar, Spinner, ErrorMsg } from "../components/UI";
import { fetchInboundCalls } from "../api/callohm";
import { Search, PhoneIncoming } from "lucide-react";

const MOCK_INBOUND = [
  { id:1, from:"+918186878842", to:"+919876543210", duration:"4:32", time:"10:42 AM", date:"19 May 2026", status:"completed", recording:true  },
  { id:2, from:"+918919568249", to:"+919876543210", duration:"2:18", time:"09:15 AM", date:"19 May 2026", status:"completed", recording:true  },
  { id:3, from:"+91637614657",  to:"+919876543210", duration:"6:50", time:"08:00 AM", date:"19 May 2026", status:"missed",    recording:false },
  { id:4, from:"+918637277817", to:"+919876543210", duration:"3:44", time:"Yesterday", date:"18 May 2026", status:"completed", recording:true  },
];

export default function Inbound({ agentId }) {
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
      const data = await fetchInboundCalls("today", agentId);
      setCalls(data.calls || []);
    } catch (e) {
      setError(e.message || "Failed to load inbound calls");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorMsg msg={error} onRetry={loadCalls} />;

  const filtered = calls.filter(c =>
    c.from.includes(search) || c.to.includes(search)
  );

  return (
    <div style={{ padding:"clamp(16px, 4vw, 24px)" }}>
      <div style={{ marginBottom:16 }}>
        <h1 style={{ margin:0, fontSize:20, fontWeight:700, color:"var(--text)" }}>Inbound Calls</h1>
        <p style={{ margin:"4px 0 0 0", fontSize:12, color:"var(--muted)" }}>
          View and manage incoming calls to your AI agent.
        </p>
      </div>

      <div style={{ 
        flex:1, minWidth:220, background:"var(--surface)", border:"1px solid var(--border)",
        borderRadius:10, padding:"10px 14px", display:"flex", alignItems:"center", gap:10,
        maxWidth:400, marginBottom:14
      }}>
        <Search size={16} color="var(--muted)" />
        <input 
          placeholder="Search by number..." 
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
                <th style={{ padding:"14px 16px", textAlign:"left" }}>From</th>
                <th style={{ padding:"14px 16px", textAlign:"left" }}>To</th>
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
                      width:36, height:36, borderRadius:"50%", background:"#e8f5e9",
                      display:"flex", alignItems:"center", justifyContent:"center"
                    }}>
                      <PhoneIncoming size={16} color="#2e7d32" />
                    </div>
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:13, fontWeight:600, color:"var(--text)", fontFamily:"var(--mono)" }}>
                    {call.from}
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:13, color:"var(--muted)", fontFamily:"var(--mono)" }}>
                    {call.to}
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
                      background: call.status === "completed" ? "#e8f5e9" : "#fcebeb",
                      color: call.status === "completed" ? "#2e7d32" : "#a32d2d"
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
