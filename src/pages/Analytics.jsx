// src/pages/Analytics.jsx
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { MetricCard, Card, Spinner, ErrorMsg } from "../components/UI";
import { useAnalytics } from "../hooks/useData";
import { MOCK_ANALYTICS } from "../api/mockData";

const TYPE_COLORS = ["#378ADD","#EF9F27","#7F77DD","#1D9E75"];

export default function Analytics({ agentId }) {
  const { data, loading, error } = useAnalytics("month", agentId);
  const d = data || MOCK_ANALYTICS;

  if (error) return <ErrorMsg msg={error} />;
  if (loading) return <Spinner />;

  const monthData = d.monthly.map((v,i) => ({ label:d.monthLabels[i], calls:v }));
  const pieData = d.byType.map(t => ({ name:t.name, value:t.val }));

  return (
    <div style={{ padding:24 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,minmax(0,1fr))", gap:12, marginBottom:20 }}>
        <MetricCard icon="📞" label="Total calls (month)" value={d.totalCalls}     delta="18% vs last month" up />
        <MetricCard icon="📊" label="Conversion rate"     value={d.conversionRate} delta="2.1% better"       up />
        <MetricCard icon="💰" label="Revenue pipeline"    value={d.pipeline}       delta="₹6Cr growth"       up />
      </div>

      <Card title="Monthly call volume" action={<span style={{ fontSize:11, color:"var(--muted)" }}>Jan – May 2026</span>}>
        <div style={{ padding:"12px 18px 18px" }}>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={monthData}>
              <XAxis dataKey="label" tick={{ fontSize:11, fill:"var(--muted)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize:10, fill:"var(--muted)" }} axisLine={false} tickLine={false} width={32} />
              <Tooltip />
              <Line type="monotone" dataKey="calls" stroke="var(--accent)" strokeWidth={2.5}
                dot={{ r:4, fill:"var(--accent)" }} activeDot={{ r:6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div style={{ display:"grid", gridTemplateColumns:"1.3fr 1fr", gap:14, marginTop:14 }}>
        <Card title="Calls by locality">
          <div style={{ padding:"12px 18px 18px", display:"flex", flexDirection:"column", gap:10 }}>
            {d.byLocality.map(b => (
              <div key={b.name} style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ fontSize:11, color:"var(--muted)", width:100, flexShrink:0 }}>{b.name}</div>
                <div style={{ flex:1, background:"var(--surface)", borderRadius:4, height:8 }}>
                  <div style={{ width:`${(b.val/95)*100}%`, background:"var(--accent)", height:8, borderRadius:4 }} />
                </div>
                <div style={{ fontSize:11, fontWeight:600, color:"var(--text)", width:24, textAlign:"right" }}>{b.val}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Property type interest">
          <div style={{ padding:16, display:"flex", flexDirection:"column", alignItems:"center", gap:12 }}>
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie data={pieData} dataKey="value" innerRadius={42} outerRadius={64} paddingAngle={3}>
                  {pieData.map((_, i) => <Cell key={i} fill={TYPE_COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v,n) => [`${v}%`, n]} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display:"flex", flexWrap:"wrap", gap:8, justifyContent:"center" }}>
              {pieData.map((d,i) => (
                <span key={d.name} style={{ display:"flex", alignItems:"center", gap:5, fontSize:11, color:"var(--muted)" }}>
                  <span style={{ width:10, height:10, borderRadius:2, background:TYPE_COLORS[i], display:"block" }} />
                  {d.name} {d.value}%
                </span>
              ))}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
