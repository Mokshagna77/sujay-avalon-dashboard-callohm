// src/App.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Overview from "./pages/Overview";
import Calls from "./pages/Calls";
import Pipeline from "./pages/Pipeline";
import Analytics from "./pages/Analytics";
import Chat from "./pages/Chat";
import Settings from "./pages/Settings";
import Agents from "./pages/agents";
import Telephony from "./pages/Telephony";

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <div style={{ display:"flex", minHeight:"100vh", background:"var(--bg)", color:"var(--text)", fontFamily:"'Urbanist', system-ui, sans-serif" }}>
        <Sidebar />
        <main style={{ flex:1, overflowY:"auto", width:"100%", maxWidth:"100%" }}>
          {/* Top bar */}
          <div style={{ 
            padding:"14px 24px", 
            borderBottom:"1px solid var(--border)",
            background:"rgba(255,255,255,0.85)", 
            display:"flex", 
            justifyContent:"space-between", 
            alignItems:"center",
            position:"sticky", 
            top:0, 
            zIndex:10,
            backdropFilter:"blur(8px)"
          }}>
            <div style={{ fontSize:13, color:"var(--muted)" }}>
              Thursday, June 18, 2026
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <span style={{ 
                background:"#E8F5E9", 
                color:"#2E7D32",
                padding:"4px 12px", 
                borderRadius:100, 
                fontSize:11, 
                fontWeight:600,
                display:"flex",
                alignItems:"center",
                gap:6
              }}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:"#2E7D32", animation:"pulse 2s infinite" }} />
                Bot live
              </span>
              <div style={{ 
                width:32, height:32, borderRadius:"50%",
                background:"var(--accent)", color:"#fff",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:12, fontWeight:700
              }}>CA</div>
            </div>
          </div>

          <Routes>
            <Route path="/"          element={<Overview  />} />
            <Route path="/overview"  element={<Overview  />} />
            <Route path="/calls"     element={<Calls     />} />
            <Route path="/pipeline"  element={<Pipeline  />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/chat"      element={<Chat      />} />
            <Route path="/settings"  element={<Settings  />} />
            <Route path="/agents"    element={<Agents />} />
            <Route path="/telephony" element={<Telephony />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}