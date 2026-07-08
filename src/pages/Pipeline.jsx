// src/pages/Pipeline.jsx
import { useState, useEffect } from "react";
import { BarChart3 } from "lucide-react";
import { Card, Avatar, Spinner, ErrorMsg } from "../components/UI";
import { usePipeline } from "../hooks/useData";
import { MOCK_PIPELINE } from "../api/mockData";

const COLS = [
  { key:"new",        label:"New",        bg:"#E6F1FB", tc:"#185FA5" },
  { key:"interested", label:"Interested", bg:"#FAEEDA", tc:"#854F0B" },
  { key:"siteVisit",  label:"Site visit", bg:"#EEEDFE", tc:"#3C3489" },
  { key:"closed",     label:"Closed",     bg:"#EAF3DE", tc:"#3B6D11" },
];

function LeadCard({ lead }) {
  return (
    <div style={{ background:"var(--card)", border:"1px solid var(--border)",
      borderRadius:10, padding:"12px 14px", marginBottom:8,
      transition:"transform 0.15s, box-shadow 0.15s", cursor:"default",
      boxShadow:"0 2px 8px rgba(0,0,0,0.04)"
    }}
      onMouseEnter={e => { e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 4px 12px rgba(0,0,0,0.08)"; }}
      onMouseLeave={e => { e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="0 2px 8px rgba(0,0,0,0.04)"; }}
    >
      <div style={{ fontSize:13, fontWeight:600, color:"var(--text)" }}>{lead.name}</div>
      <div style={{ fontSize:11, color:"var(--muted)", marginTop:3 }}>{lead.type} · {lead.area}</div>
      <div style={{ fontSize:12, fontWeight:600, marginTop:6,
        color: lead.sold ? "#2E7D32" : "var(--accent)" }}>
        {lead.budget}{lead.sold && " ✓ sold"}
      </div>
    </div>
  );
}

export default function Pipeline({ agentId }) {
  const { data, loading, error } = usePipeline(agentId);
  const pipeline = data || MOCK_PIPELINE;

  if (loading) return <Spinner />;
  if (error) return <ErrorMsg msg={error} />;
  return (
    <div style={{ padding:"clamp(16px, 4vw, 24px)" }}>
      <div style={{ 
        display:"grid", 
        gridTemplateColumns:"repeat(4, minmax(0,1fr))", 
        gap:14,
      }} className="pipeline-grid">
        {COLS.map(col => (
          <div key={col.key}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <span style={{ fontSize:12, fontWeight:700, color:"var(--muted)",
                textTransform:"uppercase", letterSpacing:"0.05em" }}>{col.label}</span>
              <span style={{ background:col.bg, color:col.tc, padding:"3px 10px",
                borderRadius:100, fontSize:11, fontWeight:600 }}>{(pipeline[col.key] || []).length}</span>
            </div>
            {(pipeline[col.key] || []).map((lead, i) => (
              <LeadCard key={i} lead={lead} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}