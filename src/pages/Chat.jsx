// src/pages/Chat.jsx
import { useState, useRef, useEffect } from "react";
import { MOCK_MODE } from "../api/callohm";
import { sendChatMessage } from "../api/callohm";
import { MOCK_CHAT_RESPONSES } from "../api/mockData";

const QUICK_PROMPTS = ["Show hot leads","Call stats today","Revenue pipeline","Site visits","Analytics summary"];

function getMockReply(msg) {
  const low = msg.toLowerCase();
  for (const [k, v] of Object.entries(MOCK_CHAT_RESPONSES)) {
    if (low.includes(k)) return v;
  }
  return MOCK_CHAT_RESPONSES.default;
}

export default function Chat() {
  const [messages, setMessages] = useState([
    { from:"bot", text:"Hello! I'm your Callohm AI assistant. I can help with lead summaries, call analytics, pipeline updates, and site visit scheduling. What would you like to know?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages]);

  const send = async (msg = input.trim()) => {
    if (!msg || loading) return;
    setInput("");
    const userMsg = { from:"user", text:msg };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      let reply;
      if (MOCK_MODE) {
        await new Promise(r => setTimeout(r, 900));
        reply = getMockReply(msg);
      } else {
        const history = messages.map(m => ({ role: m.from === "bot" ? "assistant" : "user", content: m.text }));
        const res = await sendChatMessage(msg, history);
        reply = res.reply || "Sorry, I couldn't get a response.";
      }
      setMessages(prev => [...prev, { from:"bot", text:reply }]);
    } catch (e) {
      setMessages(prev => [...prev, { from:"bot", text:`Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding:24, maxWidth:780 }}>
      <div style={{ border:"1px solid var(--border)", borderRadius:14, overflow:"hidden" }}>
        {/* Header */}
        <div style={{ padding:"13px 18px", borderBottom:"1px solid var(--border)",
          display:"flex", justifyContent:"space-between", alignItems:"center",
          background:"var(--card)" }}>
          <div>
            <span style={{ fontSize:14, fontWeight:700, color:"var(--text)" }}>🤖 Callohm AI assistant</span>
            <span style={{ fontSize:11, color:"var(--muted)", marginLeft:10 }}>
              {MOCK_MODE ? "Demo mode — connect API to go live" : "Connected to your Callohm API"}
            </span>
          </div>
          <span style={{ background:"#EAF3DE", color:"#3B6D11",
            padding:"3px 10px", borderRadius:100, fontSize:10, fontWeight:700 }}>
            ● Online
          </span>
        </div>

        {/* Messages */}
        <div style={{ height:360, overflowY:"auto", padding:18,
          display:"flex", flexDirection:"column", gap:14,
          background:"var(--surface)" }}>
          {messages.map((m, i) => (
            <div key={i} style={{ display:"flex", flexDirection:"column",
              alignItems: m.from === "user" ? "flex-end" : "flex-start" }}>
              <div style={{ fontSize:10, color:"var(--muted)", marginBottom:4, fontWeight:600 }}>
                {m.from === "bot" ? "🤖 Callohm AI" : "You"}
              </div>
              <div style={{ maxWidth:"82%", padding:"10px 14px", borderRadius:12, fontSize:13,
                lineHeight:1.6,
                background: m.from === "bot" ? "var(--card)" : "var(--accent)",
                color: m.from === "bot" ? "var(--text)" : "#fff",
                border: m.from === "bot" ? "1px solid var(--border)" : "none" }}>
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-start" }}>
              <div style={{ fontSize:10, color:"var(--muted)", marginBottom:4, fontWeight:600 }}>🤖 Callohm AI</div>
              <div style={{ padding:"10px 16px", borderRadius:12, background:"var(--card)",
                border:"1px solid var(--border)", fontSize:13, color:"var(--muted)" }}>
                Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        <div style={{ padding:"10px 18px 0", background:"var(--card)",
          borderTop:"1px solid var(--border)", display:"flex", gap:7, flexWrap:"wrap" }}>
          {QUICK_PROMPTS.map(q => (
            <button key={q} onClick={() => send(q)} style={{
              fontSize:11, padding:"4px 12px", borderRadius:100, cursor:"pointer",
              border:"1px solid var(--border)", background:"var(--surface)",
              color:"var(--muted)", fontWeight:500, marginBottom:10,
            }}>{q}</button>
          ))}
        </div>

        {/* Input */}
        <div style={{ display:"flex", gap:10, padding:"12px 18px",
          background:"var(--card)", borderTop:"1px solid var(--border)" }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && send()}
            placeholder="Ask about leads, calls, analytics, site visits..."
            style={{ flex:1, fontSize:13, padding:"9px 14px",
              border:"1px solid var(--border)", borderRadius:9,
              background:"var(--surface)", color:"var(--text)",
              outline:"none" }}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()} style={{
            padding:"9px 20px", background: loading ? "var(--border)" : "var(--accent)",
            color:"#fff", border:"none", borderRadius:9, cursor: loading ? "default" : "pointer",
            fontSize:13, fontWeight:600, transition:"background 0.15s",
          }}>Send</button>
        </div>
      </div>
    </div>
  );
}
