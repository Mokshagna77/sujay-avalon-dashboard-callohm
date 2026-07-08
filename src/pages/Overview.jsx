// src/pages/Overview.jsx
import { BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { MetricCard, Card, Avatar, StatusPill, Spinner, ErrorMsg } from "../components/UI";
import { useSummary, useCalls } from "../hooks/useData";
import { MOCK_CALLS, MOCK_ANALYTICS } from "../api/mockData";
import { Phone, Clock, Flame, CheckCircle2 } from "lucide-react";

const DONUT_DATA = [
  { name:"Hot",    value:11, color:"#E24B4A" },
  { name:"Warm",   value:14, color:"#EF9F27" },
  { name:"Cold",   value:8,  color:"#378ADD" },
  { name:"Closed", value:5,  color:"#639922" },
];

const WEEK_DATA = MOCK_ANALYTICS.weekly.map((v,i) => ({ day:MOCK_ANALYTICS.weekLabels[i], calls:v }));

export default function Overview({ agentId }) {
  const { data: summary, loading: sLoading, error: sErr } = useSummary(agentId);
  const { data: callData, loading: cLoading } = useCalls("today", agentId);
  const calls = callData?.calls || MOCK_CALLS;

  if (sLoading) return <Spinner />;
  if (sErr) return <ErrorMsg msg={sErr} />;

  const s = summary || {};

  return (
    <div style={{ padding:"clamp(16px, 4vw, 24px)" }}>
      {/* Metrics - responsive grid */}
      <div style={{ display:"grid", gap:12, marginBottom:20 }} className="metrics-grid">
        <MetricCard icon={<Phone size={16} />} label="Calls today"   value={s.callsToday  || 38}  delta={s.callsDelta    || "12% vs yesterday"} up />
        <MetricCard icon={<Clock size={16} />} label="Avg duration"  value={s.avgDuration || "4:22"} delta={s.durationDelta|| "0:34 longer"}     up />
        <MetricCard icon={<Flame size={16} />} label="Hot leads"     value={s.hotLeads    || 11}  delta={s.hotDelta      || "3 new today"}      up />
        <MetricCard icon={<CheckCircle2 size={16} />} label="Conversions"   value={s.conversions || 6}   delta={s.convDelta     || "1 below goal"}     up={false} />
      </div>

      {/* Two column layout on tablet/desktop */}
      <div style={{ display:"grid", gap:14, marginBottom:14, alignItems:"start" }} className="agent-grid">
        {/* Recent calls */}
        <Card title="Recent calls" action={<span style={{ fontSize:12, color:"var(--muted)" }}>Last 6</span>}>
          <div style={{ padding:"0 18px" }}>
            {(cLoading ? MOCK_CALLS : calls).slice(0,6).map(c => (
              <div key={c.id} style={{ 
                display:"flex", 
                alignItems:"center", 
                gap:12, 
                padding:"12px 0", 
                borderBottom:"1px solid var(--border)",
                transition:"background 0.15s"
              }} className="fade-slide">
                <Avatar initials={c.initials} color={c.color} />
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:"var(--text)" }}>{c.name}</div>
                  <div style={{ fontSize:11, color:"var(--muted)", marginTop:2 }}>
                    {c.type} · {c.area} &nbsp;<StatusPill status={c.status} />
                  </div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:12, fontWeight:600, color:"var(--text)" }}>{c.duration}</div>
                  <div style={{ fontSize:11, color:"var(--muted)" }}>{c.time}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Donut */}
        <Card title="Lead status">
          <div style={{ padding:16, display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={DONUT_DATA} dataKey="value" innerRadius={48} outerRadius={72} paddingAngle={3}>
                  {DONUT_DATA.map((d,i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip formatter={(v,n) => [`${v} leads`, n]} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display:"flex", flexWrap:"wrap", gap:10, justifyContent:"center" }}>
              {DONUT_DATA.map(d => (
                <span key={d.name} style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color:"var(--muted)" }}>
                  <span style={{ width:10, height:10, borderRadius:2, background:d.color, display:"block" }} />
                  {d.name} {d.value}
                </span>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Weekly bar */}
      <Card title="Calls this week">
        <div style={{ padding:"8px 18px 18px" }}>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={WEEK_DATA} barCategoryGap="35%">
              <XAxis dataKey="day" tick={{ fontSize:11, fill:"var(--muted)" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip cursor={{ fill:"rgba(0,0,0,0.04)" }} />
              <Bar dataKey="calls" fill="var(--accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}