import { NavLink } from "react-router-dom";
import { LayoutDashboard, Bot, Phone, BarChart3, MessageSquare, Settings, Globe } from "lucide-react";

const NAV = [
  { to:"/",          icon:"dashboard", iconComponent: LayoutDashboard, label:"Overview"      },
  { to:"/agents",    icon:"bot", iconComponent: Bot, label:"Agents"        },
  { to:"/calls",     icon:"phone", iconComponent: Phone, label:"Call logs"     },
  { to:"/telephony", icon:"globe", iconComponent: Globe, label:"Telephony"     },
  { to:"/pipeline",  icon:"folder", iconComponent: BarChart3, label:"Pipeline"      },
  { to:"/analytics", icon:"chart", iconComponent: BarChart3, label:"Analytics"     },
  { to:"/chat",      icon:"message", iconComponent: MessageSquare, label:"AI assistant"  },
  { to:"/settings",  icon:"settings", iconComponent: Settings, label:"Settings"      },
];

export default function Sidebar() {
  return (
    <aside className="sidebar" style={{ 
      width:240, 
      background:"var(--sidebar)", 
      borderRight:"1px solid var(--border)",
      display:"flex", 
      flexDirection:"column", 
      flexShrink:0, 
      minHeight:"100vh" 
    }}>
      {/* Logo */}
      <div style={{ padding:"24px 20px 20px", borderBottom:"1px solid var(--border)" }}>
        <div style={{ 
          fontSize:20, 
          fontWeight:700, 
          color:"var(--accent)", 
          letterSpacing:-0.2,
          display:"flex",
          alignItems:"center",
          gap:8
        }}>
          <Bot size={22} strokeWidth={2} />
          <span className="logo-text">Callohm</span>
        </div>
        <div style={{ 
          fontSize:11, 
          color:"var(--muted)", 
          marginTop:4, 
          fontWeight:400 
        }}>
          AI Voice Bot Dashboard
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding:"12px 12px", flex:1 }}>
        {NAV.map(({ to, iconComponent: Icon, label }) => (
          <NavLink key={to} to={to} end={to==="/"} style={({ isActive }) => ({
            display:"flex", 
            alignItems:"center", 
            gap:10, 
            padding:"10px 14px",
            borderRadius:10, 
            marginBottom:2, 
            fontSize:13, 
            fontWeight:500,
            textDecoration:"none", 
            transition:"all 0.15s",
            background: isActive ? "var(--accent)" : "transparent",
            color: isActive ? "#fff" : "var(--muted)",
          })}>
            {({ isActive }) => (
              <>
                <Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Status footer */}
      <div style={{ padding:"16px 20px", borderTop:"1px solid var(--border)" }}>
        <div style={{ 
          display:"flex", 
          alignItems:"center", 
          gap:6, 
          fontSize:12, 
          color:"var(--muted)" 
        }}>
          <span style={{ 
            width:8, height:8, borderRadius:"50%", background:"#3B6D11",
            display:"inline-block", animation:"pulse 2s infinite",
            boxShadow:"0 0 0 2px #fff, 0 0 0 4px #EAF3DE"
          }} />
          Bot live · 38 calls today
        </div>
        <div style={{ 
          fontSize:11, 
          color:"var(--muted)", 
          marginTop:4, 
          opacity:0.6 
        }}>
          Callohm v1.0 · Demo mode
        </div>
      </div>
    </aside>
  );
}