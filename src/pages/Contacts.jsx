// src/pages/Contacts.jsx
import { useState, useEffect } from "react";
import { Card, Avatar, Spinner, ErrorMsg } from "../components/UI";
import { fetchContacts, createContact, downloadContactTemplate, uploadContacts } from "../api/callohm";
import { Plus, Search, Edit, Trash2, Download, Upload, X } from "lucide-react";

const MOCK_CONTACTS = [
  { id:1, name:"Vamsi",       initials:"VM", color:"blue",   phone:"+91637614657",   created:"19 May 2026", status:"active"  },
  { id:2, name:"Siva",        initials:"SV", color:"green",  phone:"+918186878842",  created:"19 May 2026", status:"active"  },
  { id:3, name:"Seemanth",    initials:"SM", color:"amber",  phone:"+918919568249",  created:"19 May 2026", status:"active"  },
  { id:4, name:"Sanjeev",     initials:"SJ", color:"purple", phone:"+918637277817",  created:"19 May 2026", status:"inactive"},
  { id:5, name:"Manoj",       initials:"MJ", color:"blue",   phone:"+917972707874",  created:"12 May 2026", status:"active"  },
  { id:6, name:"Mani",        initials:"MN", color:"green",  phone:"+919052657967",  created:"12 May 2026", status:"active"  },
  { id:7, name:"Bhavani",     initials:"BH", color:"amber",  phone:"+919876543210",  created:"12 May 2026", status:"active"  },
  { id:8, name:"Shashi",      initials:"SK", color:"purple", phone:"+917032703081",  created:"12 May 2026", status:"active"  },
];

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState("active");
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 10;

  useEffect(() => { setPage(0); }, [searchQuery]);

  const handleTemplate = () => {
    const url = downloadContactTemplate();
    const a = document.createElement('a');
    a.href = url;
    a.download = 'contacts_template.xlsx';
    a.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const res = await uploadContacts(file);
      await loadContacts();
      alert(`Uploaded ${res.count} contacts successfully.`);
    } catch (err) {
      console.error('Upload failed:', err);
      setError(err.message || "Upload failed");
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchContacts();
      setContacts(data.contacts || []);
    } catch (e) {
      setError(e.message || "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = async (e) => {
    e.preventDefault();
    try {
      await createContact({ name, phone, status });
      await loadContacts();
      setShowAddModal(false);
      setName("");
      setPhone("");
      setStatus("active");
    } catch (err) {
      setError(err.message || "Failed to add contact");
    }
  };

  if (loading) return <Spinner />;
  if (error) return <ErrorMsg msg={error} onRetry={loadContacts} />;

  const filtered = contacts.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageData = filtered.slice(safePage * PAGE_SIZE, (safePage + 1) * PAGE_SIZE);

  return (
    <div style={{ padding: "clamp(16px, 4vw, 24px)" }}>
      <div style={{ 
        marginBottom: 20,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 12
      }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "var(--text)" }}>Saved Contacts</h1>
        <div style={{ 
          width: 38, height: 38, borderRadius: "50%",
          background: "var(--surface)", border: "1px solid var(--border)",
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--muted)", fontSize: 16, cursor: "pointer"
        }}>☀</div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <h2 style={{ margin: "0 0 4px 0", fontSize: 18, fontWeight: 600, color: "var(--text)" }}>Contacts</h2>
        <p style={{ margin: 0, fontSize: 12, color: "var(--muted)" }}>
          Manage your contacts and bulk import via Excel.
        </p>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
        <div style={{ 
          flex: 1, minWidth: 240, position: "relative",
          background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 10,
          padding: "10px 14px", display: "flex", alignItems: "center", gap: 10
        }}>
          <Search size={16} color="var(--muted)" />
          <input
            type="text"
            placeholder="Search contacts..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{
              flex: 1, border: "none", background: "transparent", outline: "none",
              fontSize: 13, color: "var(--text)", fontFamily: "inherit"
            }}
          />
        </div>
        <button className="btn" onClick={handleTemplate} style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 16px" }}>
          <Download size={14} /> Template
        </button>
        <label className="btn" style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 16px", cursor: "pointer" }}>
          <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload'}
          <input type="file" accept=".xlsx,.xls,.csv" onChange={handleFileChange} style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }} />
        </label>
        <button className="btn primary" onClick={() => setShowAddModal(true)} style={{ display: "flex", alignItems: "center", gap: 7, padding: "10px 16px" }}>
          <Plus size={14} /> Add Contact
        </button>
      </div>

      {showAddModal && (
        <div style={{ position:'fixed', inset:0, zIndex:200, background:'rgba(0,0,0,.45)', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <div style={{ background:'var(--card)', borderRadius:'var(--r-xl)', width:'100%', maxWidth:420, margin:'0 16px', boxShadow:'0 24px 64px rgba(0,0,0,.22)' }}>
            <div style={{ padding:'14px 18px 10px', borderBottom:'1px solid var(--line-2)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <h3 style={{ margin:0, fontSize:15, fontWeight:700, color:'var(--ink)' }}>Add Contact</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--muted)', padding:4 }}>
                <X size={15}/>
              </button>
            </div>
            <form onSubmit={handleAddContact} style={{ padding:'14px 18px', display:'flex', flexDirection:'column', gap:12 }}>
              <div>
                <label style={{ fontSize:11, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.08em' }}>Name</label>
                <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="Full name" required style={{ marginTop:4 }} />
              </div>
              <div>
                <label style={{ fontSize:11, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'.08em' }}>Phone</label>
                <input className="input" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91 98765 43210" required style={{ marginTop:4 }} />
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
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ 
                borderBottom: "2px solid var(--border)", 
                fontSize: 11, color: "var(--muted)", fontWeight: 700, 
                textTransform: "uppercase", letterSpacing: "0.08em" 
              }}>
                <th style={{ padding: "14px 16px", textAlign: "left", width: 60 }}></th>
                <th style={{ padding: "14px 16px", textAlign: "left" }}>Name</th>
                <th style={{ padding: "14px 16px", textAlign: "left" }}>Phone</th>
                <th style={{ padding: "14px 16px", textAlign: "left" }}>Created</th>
                <th style={{ padding: "14px 16px", textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map(contact => (
                <tr key={contact.id} style={{ borderBottom: "1px solid var(--border)" }} className="fade-slide">
                  <td style={{ padding: "14px 16px", textAlign: "center" }}>
                    <Avatar initials={contact.initials} color={contact.color} size={38} />
                  </td>
                  <td style={{ padding: "14px 16px", fontSize: 14, fontWeight: 600, color: "var(--text)" }}>
                    {contact.name}
                  </td>
                  <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--muted)", fontFamily: "var(--mono)" }}>
                    {contact.phone}
                  </td>
                  <td style={{ padding: "14px 16px", fontSize: 13, color: "var(--muted)" }}>
                    {contact.created}
                  </td>
                  <td style={{ padding: "14px 16px", textAlign: "right" }}>
                    <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                      <button 
                        onClick={() => {}}
                        style={{ 
                          background: "none", border: "none", cursor: "pointer", 
                          color: "var(--muted)", padding: 6, borderRadius: 6,
                          transition: "background 0.15s"
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "var(--surface)"}
                        onMouseLeave={e => e.currentTarget.style.background = "none"}
                      >
                        <Edit size={15} />
                      </button>
                      <button 
                        onClick={() => setContacts(prev => prev.filter(c => c.id !== contact.id))}
                        style={{ 
                          background: "none", border: "none", cursor: "pointer", 
                          color: "var(--muted)", padding: 6, borderRadius: 6,
                          transition: "background 0.15s"
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "var(--surface)"}
                        onMouseLeave={e => e.currentTarget.style.background = "none"}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ padding: 40, textAlign: "center", color: "var(--muted)", fontSize: 13 }}>
                    No contacts match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > PAGE_SIZE && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid var(--border)' }}>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>
              Showing {safePage * PAGE_SIZE + 1}-{Math.min((safePage + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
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
