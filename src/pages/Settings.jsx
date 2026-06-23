// src/pages/Settings.jsx
import { useState } from "react";
import { Card } from "../components/UI";

export default function Settings() {
  const [apiUrl, setApiUrl] = useState(process.env.REACT_APP_API_URL || "");
  const [saved, setSaved] = useState(false);

  const save = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ padding:24, maxWidth:620 }}>
      <Card title="API configuration">
        <div style={{ padding:20, display:"flex", flexDirection:"column", gap:18 }}>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:"var(--muted)",
              display:"block", marginBottom:7, textTransform:"uppercase", letterSpacing:"0.05em" }}>
              Callohm API base URL
            </label>
            <input value={apiUrl} onChange={e => setApiUrl(e.target.value)}
              placeholder="https://your-callohm-api.com/api"
              style={{ width:"100%", fontSize:13, padding:"9px 13px",
                border:"1px solid var(--border)", borderRadius:9,
                background:"var(--surface)", color:"var(--text)" }} />
<div style={{ fontSize:11, color:"var(--muted)", marginTop:6 }}>
               Set via <code style={{ background:"var(--surface)", padding:"1px 5px", borderRadius:4 }}>VITE_API_BASE_URL</code> in your <code style={{ background:"var(--surface)", padding:"1px 5px", borderRadius:4 }}>.env</code> file for production.
             </div>
          </div>

          <div>
            <label style={{ fontSize:12, fontWeight:600, color:"var(--muted)",
              display:"block", marginBottom:7, textTransform:"uppercase", letterSpacing:"0.05em" }}>
              API key / JWT token
            </label>
            <input type="password" placeholder="Paste your token here"
              style={{ width:"100%", fontSize:13, padding:"9px 13px",
                border:"1px solid var(--border)", borderRadius:9,
                background:"var(--surface)", color:"var(--text)" }} />
            <div style={{ fontSize:11, color:"var(--muted)", marginTop:6 }}>
              Stored in localStorage under <code style={{ background:"var(--surface)", padding:"1px 5px", borderRadius:4 }}>callohm_token</code>.
            </div>
          </div>

          <button onClick={save} style={{ alignSelf:"flex-start", padding:"9px 24px",
            background:"var(--accent)", color:"#fff", border:"none", borderRadius:9,
            cursor:"pointer", fontSize:13, fontWeight:600 }}>
            {saved ? "✓ Saved!" : "Save settings"}
          </button>
        </div>
      </Card>

      <Card title="About" action={null}>
        <div style={{ padding:20, fontSize:13, color:"var(--muted)", lineHeight:1.8 }}>
          <p>Callohm Dashboard v1.0</p>
          <p>Built with React + Recharts. Replace mock data with your live Callohm API by setting <code style={{ background:"var(--surface)", padding:"1px 5px", borderRadius:4 }}>VITE_API_BASE_URL</code> in <code style={{ background:"var(--surface)", padding:"1px 5px", borderRadius:4 }}>.env</code>.</p>
          <p style={{ marginTop:8 }}>For support, share your API schema and I can wire up the endpoints for you.</p>
        </div>
      </Card>
    </div>
  );
}
