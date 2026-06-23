import React from 'react';

export const STATUS_CONFIG = {
  hot:    { bg:"#FCEBEB", text:"#A32D2D", label:"Hot"    },
  warm:   { bg:"#FAEEDA", text:"#854F0B", label:"Warm"   },
  cold:   { bg:"#E6F1FB", text:"#185FA5", label:"Cold"   },
  closed: { bg:"#EAF3DE", text:"#3B6D11", label:"Closed" },
};

const AVATAR_COLORS = {
  blue:  { bg:"#E6F1FB", text:"#185FA5" },
  green: { bg:"#EAF3DE", text:"#3B6D11" },
  amber: { bg:"#FAEEDA", text:"#854F0B" },
  purple: { bg:"#F0E6FB", text:"#6B46A3" },
};

export function Avatar({ initials, color = "blue", size = 34 }) {
  const c = AVATAR_COLORS[color] || AVATAR_COLORS.blue;
  return (
    <div style={{ 
      width:size, height:size, borderRadius:"50%", background:c.bg, color:c.text,
      display:"flex", alignItems:"center", justifyContent:"center",
      fontSize:Math.max(10, size*0.33), fontWeight:600, flexShrink:0, letterSpacing:0.5,
      boxShadow:"0 2px 8px rgba(0,0,0,0.08)"
    }}>
      {initials}
    </div>
  );
}

export function StatusPill({ status }) {
  const s = STATUS_CONFIG[status] || STATUS_CONFIG.cold;
  return (
    <span style={{ 
      background:s.bg, color:s.text, padding:"3px 10px",
      borderRadius:100, fontSize:11, fontWeight:600,
      boxShadow:"0 1px 3px rgba(0,0,0,0.06)"
    }}>
      {s.label}
    </span>
  );
}

export function MetricCard(props = {}) {
  const { label, value, delta, up, icon } = props;
  return (
    <div style={{ 
      background:"var(--card)", border:"1px solid var(--border)",
      borderRadius:14, padding:"20px", position:"relative", overflow:"hidden",
      transition:"transform 0.2s, box-shadow 0.2s",
      boxShadow:"0 2px 12px rgba(0,0,0,0.04)"
    }} className="metric-card">
      <div style={{ 
        fontSize:11, color:"var(--muted)", marginBottom:10,
        textTransform:"uppercase", letterSpacing:"0.08em", fontWeight:700 }}>
        {icon && <span style={{ marginRight:8, display:"inline-flex", alignItems:"center" }}>{icon}</span>}{label}
      </div>
      <div style={{ fontSize:28, fontWeight:700, color:"var(--text)", lineHeight:1.1, letterSpacing:-0.3 }}>{value}</div>
      {delta && (
        <div style={{ 
          fontSize:12, color: up ? "#2E7D32" : "#C62828", marginTop:8, 
          fontWeight:500, display:"flex", alignItems:"center", gap:4
        }}>
          {up ? "↑" : "↓"} {delta}
        </div>
      )}
    </div>
  );
}

export function Card(props = {}) {
  const { title, children, action, style } = props;
  return (
    <div style={{ 
      background:"var(--card)", border:"1px solid var(--border)",
      borderRadius:16, overflow:"hidden", boxShadow:"0 4px 20px rgba(0,0,0,0.06)",
      ...style
    }} className="card">
      {title && (
        <div style={{ 
          padding:"14px 20px", borderBottom:"1px solid var(--border)",
          display:"flex", justifyContent:"space-between", alignItems:"center",
          background:"var(--surface)"
        }}>
          <span style={{ fontSize:14, fontWeight:600, color:"var(--text)" }}>{title}</span>
          {action}
        </div>
      )}
      <div>{children}</div>
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:40 }}>
      <div style={{ 
        width:28, height:28, border:"2px solid var(--border)",
        borderTopColor:"var(--accent)", borderRadius:"50%",
        animation:"spin 0.8s linear infinite" }} />
    </div>
  );
}

export function ErrorMsg({ msg }) {
  return (
    <div style={{ 
      padding:16, color:"#C62828", background:"#FFEBEE",
      borderRadius:10, fontSize:13, margin:16, border:"1px solid #FFCDD2",
      display:"flex", alignItems:"center", gap:8
    }}>
      <span>⚠</span> {msg}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <div style={{ 
      padding:48, textAlign:"center", color:"var(--muted)",
      display:"flex", flexDirection:"column", alignItems:"center", gap:16
    }}>
      {icon && <div style={{ opacity:0.4 }}>{icon}</div>}
      <div>
        <div style={{ fontSize:15, fontWeight:600, color:"var(--text)", marginBottom:6 }}>{title}</div>
        {description && <div style={{ fontSize:13 }}>{description}</div>}
      </div>
      {action}
    </div>
  );
}

export function Badge({ children, variant = "default", ...props }) {
  const variants = {
    default: { bg:"var(--surface)", color:"var(--muted)" },
    ok: { bg:"#EAF3DE", color:"#2E7D32" },
    warn: { bg:"#FFF8E1", color:"#F57C00" },
    error: { bg:"#FFEBEE", color:"#C62828" },
  };
  const v = variants[variant] || variants.default;
  return (
    <span style={{
      ...v, padding:"3px 10px", borderRadius:100, fontSize:11, fontWeight:600,
      ...props.style
    }}>
      {children}
    </span>
  );
}