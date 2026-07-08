import { NavLink } from "react-router-dom";
import { useState } from "react";
import { LayoutDashboard, Bot, Phone, BarChart3, MessageSquare, Settings, Globe, Users, PhoneIncoming, PhoneOutgoing, PhoneCall, ChevronDown, ChevronUp } from "lucide-react";

const NAV = [
  { to:"/", icon:"dashboard", iconComponent: LayoutDashboard, label:"Overview" },
  { to:"/calls", icon:"phone", iconComponent: Phone, label:"Call logs" },
  { to:"/pipeline", icon:"folder", iconComponent: BarChart3, label:"Pipeline" },
  { to:"/analytics", icon:"chart", iconComponent: BarChart3, label:"Analytics" },
  { to:"/settings", icon:"settings", iconComponent: Settings, label:"Settings" },
];

const CALL_STUDIO_ITEMS = [
  { to:"/contacts",   iconComponent: Users,         label:"Contacts"      },
  { to:"/phone-numbers", iconComponent: PhoneCall,   label:"Phone Numbers" },
  { to:"/inbound",    iconComponent: PhoneIncoming,  label:"Inbound"       },
  { to:"/outbound",   iconComponent: PhoneOutgoing,  label:"Outbound"      },
];

export default function Sidebar() {
  const [callStudioOpen, setCallStudioOpen] = useState(true);

  return (
    <aside className="sidebar" style={{ 
      width:240, 
      background:"#0b0f19",
      borderRight:"1px solid #1e2330",
      display:"flex", 
      flexDirection:"column", 
      flexShrink:0, 
      minHeight:"100vh" 
    }}>
      {/* Logo */}
      <div style={{ padding:"24px 20px 20px", borderBottom:"1px solid #1e2330" }}>
        <div style={{ 
          fontSize:20, 
          fontWeight:700, 
          color:"#2c6bed", 
          letterSpacing:-0.2,
          display:"flex",
          alignItems:"center",
          gap:8
        }}>
          <Bot size={22} strokeWidth={2} />
          <span className="logo-text">CallOHM</span>
        </div>
        <div style={{ 
          fontSize:11, 
          color:"#667085", 
          marginTop:4, 
          fontWeight:400 
        }}>
          Voice GenAgent
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding:"12px 12px", flex:1 }}>
        {/* Call Studio Section */}
        <div style={{ marginBottom: 4 }}>
          <button
            onClick={() => setCallStudioOpen(o => !o)}
            style={{
              display:"flex",
              alignItems:"center",
              justifyContent:"space-between",
              width:"100%",
              padding:"8px 14px",
              border:"none",
              background:"transparent",
              color:"#667085",
              fontSize:11,
              fontWeight:700,
              textTransform:"uppercase",
              letterSpacing:"0.08em",
              cursor:"pointer",
              transition:"color 0.15s"
            }}
          >
            <span>Call Studio</span>
            {callStudioOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>

          {callStudioOpen && (
            <div style={{ display:"flex", flexDirection:"column", gap:1 }}>
              {CALL_STUDIO_ITEMS.map(({ to, iconComponent: Icon, label }) => (
                <NavLink key={to} to={to} style={({ isActive }) => ({
                  display:"flex", 
                  alignItems:"center", 
                  gap:10, 
                  padding:"9px 14px 9px 22px",
                  borderRadius:8, 
                  fontSize:13, 
                  fontWeight:500,
                  textDecoration:"none", 
                  transition:"all 0.15s",
                  background: isActive ? "#1e1b4b" : "transparent",
                  color: isActive ? "#a5b4fc" : "#667085",
                })}>
                  <Icon size={15} strokeWidth={1.8} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {/* Other Nav Items */}
        {NAV.map(({ to, iconComponent: Icon, label }) => (
          <NavLink key={to} to={to} end={to==="/"} style={({ isActive }) => ({
            display:"flex", 
            alignItems:"center", 
            gap:10, 
            padding:"10px 14px",
            borderRadius:8, 
            marginBottom:1, 
            fontSize:13, 
            fontWeight:500,
            textDecoration:"none", 
            transition:"all 0.15s",
            background: isActive ? "#1e1b4b" : "transparent",
            color: isActive ? "#a5b4fc" : "#667085",
          })}>
            <Icon size={16} strokeWidth={1.8} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Status footer */}
      <div style={{ padding:"16px 20px", borderTop:"1px solid #1e2330" }}>
        <div style={{ 
          display:"flex", 
          alignItems:"center", 
          gap:6, 
          fontSize:12, 
          color:"#667085" 
        }}>
          <span style={{ 
            width:8, height:8, borderRadius:"50%", background:"#2e7d32",
            display:"inline-block", animation:"pulse 2s infinite"
          }} />
          Bot live · 38 calls today
        </div>
        <div style={{ 
          fontSize:11, 
          color:"#667085", 
          marginTop:4, 
          opacity:0.6 
        }}>
          Callohm v1.0 · Demo mode
        </div>
      </div>
    </aside>
  );
}
