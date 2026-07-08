// src/pages/Calls.jsx
import { useState } from "react";
import { Flame } from "lucide-react";
import { Card, Avatar, StatusPill, Spinner, ErrorMsg } from "../components/UI";
import { useCalls } from "../hooks/useData";
import { MOCK_CALLS } from "../api/mockData";

const FILTERS = [["all","All"],["hot","Hot"],["warm","Warm"],["cold","Cold"],["closed","Closed"]];

export default function Calls({ agentId }) {
  const [filter, setFilter] = useState("all");
  const { data, loading, error } = useCalls("today", agentId);
  const calls = data?.calls || MOCK_CALLS;

  if (error) return <ErrorMsg msg={error} />;

  const filtered = filter === "all" ? calls : calls.filter(c => c.status === filter);

  return (
    <div style={{ padding:"clamp(16px, 4vw, 24px)" }}>
      <div style={{ 
        display:"flex", 
        gap:8, 
        marginBottom:16, 
        flexWrap:"wrap",
        flexDirection: window.innerWidth < 480 ? "column" : "row",
      }}>
        {FILTERS.map(([v,l]) => (
          <button key={v} onClick={() => setFilter(v)} style={{
            padding:"6px 16px", 
            fontSize:12, 
            borderRadius:100, 
            cursor:"pointer", 
            fontWeight:500,
            border:`1px solid ${filter===v ? "var(--accent)" : "var(--border)"}`,
            background: filter===v ? "var(--accent)" : "transparent",
            color: filter===v ? "#fff" : "var(--muted)",
            transition:"all 0.15s",
            display:"flex",
            alignItems:"center",
            gap:4
          }}>
            {v === "hot" && <Flame size={12} />}
            {l}
          </button>
        ))}
        <span style={{ 
          marginLeft:"auto", 
          fontSize:12, 
          color:"var(--muted)", 
          alignSelf:"center",
          marginTop: window.innerWidth < 480 ? 8 : 0
        }}>
          {filtered.length} call{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      <Card>
        {loading ? <Spinner /> : (
          <div style={{ padding:"0 18px" }}>
            {filtered.length === 0 && (
              <div style={{ padding:32, textAlign:"center", color:"var(--muted)", fontSize:13 }}>
                No calls match this filter.
              </div>
            )}
            {filtered.map(c => (
              <div key={c.id} style={{ 
                display:"flex", 
                alignItems:"center", 
                gap:12,
                padding:"12px 0", 
                borderBottom:"1px solid var(--border)",
                transition:"background 0.15s"
              }}>
                <Avatar initials={c.initials} color={c.color} size={38} />
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:14, fontWeight:600, color:"var(--text)" }}>{c.name}</div>
                  <div style={{ fontSize:11, color:"var(--muted)", marginTop:3 }}>
                    {c.type} · {c.area} · Budget {c.budget}
                  </div>
                </div>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:5, flexShrink:0 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:"var(--text)" }}>{c.duration}</div>
                  <StatusPill status={c.status} />
                  <div style={{ fontSize:10, color:"var(--muted)" }}>{c.time}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}