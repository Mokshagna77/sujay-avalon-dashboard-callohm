// src/pages/PhoneNumbers.jsx
import { useState, useEffect } from "react";
import { Card, Avatar, Spinner, ErrorMsg } from "../components/UI";
import { fetchPhoneNumbers, addPhoneNumber, downloadPhoneTemplate, uploadPhoneNumbers } from "../api/callohm";
import { Plus, Search, Edit, Trash2, Download, Upload, X } from "lucide-react";

const MOCK_NUMBERS = [
  { id:1, number:"+91 98765 43210", label:"Main Line",      status:"active",   calls:245 },
  { id:2, number:"+91 87654 32109", label:"Support",        status:"active",   calls:128 },
  { id:3, number:"+91 76543 21098", label:"Sales",          status:"active",   calls:86  },
  { id:4, number:"+91 65432 10987", label:"After Hours",    status:"inactive", calls:0   },
];

export default function PhoneNumbers() {
  const [numbers, setNumbers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [number, setNumber] = useState("");
  const [label, setLabel] = useState("");
  const [status, setStatus] = useState("active");
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 10;

  const handleTemplate = () => {
    const url = downloadPhoneTemplate();
    const a = document.createElement('a');
    a.href = url;
    a.download = 'phone_numbers_template.xlsx';
    a.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadPhoneNumbers(file);
      await loadNumbers();
      alert(`Uploaded ${res.count} numbers successfully.`);
    } catch (err) {
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  useEffect(() => {
    loadNumbers();
  }, []);

  const loadNumbers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPhoneNumbers();
      setNumbers(data.numbers || []);
    } catch (e) {
      setError(e.message || "Failed to load phone numbers");
    } finally {
      setLoading(false);
    }
  };

  const handleAddNumber = async (e) => {
    e.preventDefault();
    try {
      await addPhoneNumber({ number, label, status });
      await loadNumbers();
      setShowAddModal(false);
      setNumber("");
      setLabel("");
      setStatus("active");
    } catch (err) {
      setError(err.message || "Failed to add number");
    }
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorMsg msg={error} onRetry={loadNumbers} />;

  const totalPages = Math.max(1, Math.ceil(numbers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageData = numbers.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  return (
    <div style={{ padding:"clamp(16px, 4vw, 24px)" }}>
      <div style={{ marginBottom:16 }}>
        <h1 style={{ margin:0, fontSize:20, fontWeight:700, color:"var(--text)" }}>Phone Numbers</h1>
        <p style={{ margin:"4px 0 0 0", fontSize:12, color:"var(--muted)" }}>
          Manage your telephony numbers and call routing.
        </p>
      </div>

      <div style={{ display:"flex", gap:10, marginBottom:14, flexWrap:"wrap" }}>
        <div style={{ 
          flex:1, minWidth:220, background:"var(--surface)", border:"1px solid var(--border)",
          borderRadius:10, padding:"10px 14px", display:"flex", alignItems:"center", gap:10
        }}>
          <Search size={16} color="var(--muted)" />
          <input placeholder="Search numbers..." style={{
            flex:1, border:"none", background:"transparent", outline:"none",
            fontSize:13, color:"var(--text)", fontFamily:"inherit"
          }}/>
        </div>
        <button className="btn" onClick={handleTemplate} style={{ display:"flex", alignItems:"center", gap:7, padding:"10px 16px" }}>
          <Download size={14}/> Template
        </button>
        <label className="btn" style={{ display:"flex", alignItems:"center", gap:7, padding:"10px 16px", cursor:"pointer" }}>
          <Upload size={14}/> {uploading ? 'Uploading...' : 'Upload'}
          <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileChange} style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }} />
        </label>
        <button className="btn primary" onClick={() => setShowAddModal(true)} style={{ display:"flex", alignItems:"center", gap:7, padding:"10px 16px" }}>
          <Plus size={14}/> Add Number
        </button>
      </div>

      {showAddModal && (
        <div style={{ position:'fixed', inset:0, zIndex:200, background:'rgba(0,0,0,.45)', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <div style={{ background:'var(--card)', borderRadius:'var(--r-xl)', width:'100%', maxWidth:420, margin:'0 16px', boxShadow:'0 24px 64px rgba(0,0,0,.22)' }}>
            <div style={{ padding:'14px 18px 10px', borderBottom:'1px solid var(--line-2)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <h3 style={{ margin:0, fontSize:15, fontWeight:700, color:'var(--ink)' }}>Add Phone Number</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--muted)', padding:4 }}>
                <X size={15}/>
              </button>
            </div>
            <form onSubmit={handleAddNumber} style={{ padding:'14px 18px', display:'flex', flexDirection:'column', gap:12 }}>
              <div>
                <label style={{ fontSize:11, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.08em' }}>Number</label>
                <input className="input" value={number} onChange={e => setNumber(e.target.value)} placeholder="+91 98765 43210" required style={{ marginTop:4 }} />
              </div>
              <div>
                <label style={{ fontSize:11, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.08em' }}>Label</label>
                <input className="input" value={label} onChange={e => setLabel(e.target.value)} placeholder="Main Line" style={{ marginTop:4 }} />
              </div>
              <div>
                <label style={{ fontSize:11, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.08em' }}>Status</label>
                <select className="input" value={status} onChange={e => setStatus(e.target.value)} style={{ marginTop:4 }}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              <div style={{ display:'flex', gap:8, justifyContent:'flex-end', paddingTop:4 }}>
                <button type="button" className="btn" onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Card>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr style={{ 
                borderBottom:"2px solid var(--border)",
                fontSize:11, color:"var(--muted)", fontWeight:700,
                textTransform:"uppercase", letterSpacing:"0.08em"
              }}>
                <th style={{ padding:"14px 16px", textAlign:"left", width:60 }}></th>
                <th style={{ padding:"14px 16px", textAlign:"left" }}>Number</th>
                <th style={{ padding:"14px 16px", textAlign:"left" }}>Label</th>
                <th style={{ padding:"14px 16px", textAlign:"left" }}>Status</th>
                <th style={{ padding:"14px 16px", textAlign:"right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map(n => (
                <tr key={n.id} style={{ borderBottom:"1px solid var(--border)" }} className="fade-slide">
                  <td style={{ padding:"14px 16px", textAlign:"center" }}>
                    <Avatar initials="PN" color="blue" size={36} />
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:13, fontWeight:600, color:"var(--text)", fontFamily:"var(--mono)" }}>
                    {n.number}
                  </td>
                  <td style={{ padding:"14px 16px", fontSize:13, color:"var(--muted)" }}>
                    {n.label}
                  </td>
                  <td style={{ padding:"14px 16px" }}>
                    <span style={{
                      padding:"3px 10px", borderRadius:100, fontSize:11, fontWeight:600,
                      background: n.status === "active" ? "#e8f5e9" : "#fcebeb",
                      color: n.status === "active" ? "#2e7d32" : "#a32d2d"
                    }}>
                      {n.status}
                    </span>
                  </td>
                  <td style={{ padding:"14px 16px", textAlign:"right" }}>
                    <div style={{ display:"flex", gap:6, justifyContent:"flex-end" }}>
                      <button style={{ background:"none", border:"none", cursor:"pointer", color:"var(--muted)", padding:6 }}>
                        <Edit size={15}/>
                      </button>
                      <button style={{ background:"none", border:"none", cursor:"pointer", color:"var(--muted)", padding:6 }}>
                        <Trash2 size={15}/>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {numbers.length > PAGE_SIZE && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>
              Showing {safePage * PAGE_SIZE + 1}-{Math.min((safePage + 1) * PAGE_SIZE, numbers.length)} of {numbers.length}
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn" disabled={safePage === 0} onClick={() => setPage(p => p - 1)}>Previous</button>
              <span style={{ fontSize: 12, color: 'var(--muted)', alignSelf: 'center' }}>Page {safePage + 1} of {totalPages}</span>
              <button className="btn" disabled={safePage >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
