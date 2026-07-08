// src/App.jsx
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Overview from "./pages/Overview";
import Calls from "./pages/Calls";
import Pipeline from "./pages/Pipeline";
import Analytics from "./pages/Analytics";
import Chat from "./pages/Chat";
import Settings from "./pages/Settings";
import Agents from "./pages/agents";
import Telephony from "./pages/Telephony";
import Contacts from "./pages/Contacts";
import PhoneNumbers from "./pages/PhoneNumbers";
import Inbound from "./pages/Inbound";
import Outbound from "./pages/Outbound";

const DEFAULT_AGENT_ID = import.meta.env.VITE_ELEVENLABS_AGENT_ID_CONTACTS || 'agent_sujay_avalon';

export default function App() {
  const [selectedAgentId, setSelectedAgentId] = useState(DEFAULT_AGENT_ID);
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
            <Route path="/"          element={<Overview agentId={selectedAgentId} />} />
            <Route path="/overview"  element={<Overview agentId={selectedAgentId} />} />
            <Route path="/calls"     element={<Calls agentId={selectedAgentId} />} />
            <Route path="/pipeline"  element={<Pipeline agentId={selectedAgentId} />} />
            <Route path="/analytics" element={<Analytics agentId={selectedAgentId} />} />
            <Route path="/chat"      element={<Chat agentId={selectedAgentId} />} />
            <Route path="/settings"  element={<Settings agentId={selectedAgentId} />} />
            <Route path="/agents"    element={<Agents agentId={selectedAgentId} onChangeAgent={setSelectedAgentId} />} />
            <Route path="/telephony"   element={<Telephony agentId={selectedAgentId} />} />
            <Route path="/contacts"    element={<Contacts agentId={selectedAgentId} />} />
            <Route path="/phone-numbers" element={<PhoneNumbers agentId={selectedAgentId} />} />
            <Route path="/inbound"     element={<Inbound agentId={selectedAgentId} />} />
            <Route path="/outbound"    element={<Outbound agentId={selectedAgentId} />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}