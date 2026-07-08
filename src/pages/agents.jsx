import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Mic, Play, Pause, X, Search, ChevronDown, ChevronUp, Clock, Info, Check, Edit, Save, RefreshCw, Bot, MessageSquare, Users } from 'lucide-react';
import { getAgent, getConfiguredAgentId, getVoice, listVoices, updateAgent } from '../api/agents.js';
import AgentPreviewModal from './Agents/AgentPreviewModal.jsx';

function toast(msg, type) {
  console.log(`[${type || 'info'}] ${msg}`);
}
const AGENT_ID = import.meta.env.VITE_ELEVENLABS_AGENT_ID_CONTACTS || getConfiguredAgentId();
const DEFAULT_AGENT_ID = AGENT_ID || 'agent_sujay_avalon';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'kn', label: 'Kannada' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'ml', label: 'Malayalam' },
  { code: 'mr', label: 'Marathi' },
  { code: 'bn', label: 'Bengali' },
  { code: 'gu', label: 'Gujarati' },
  { code: 'pa', label: 'Punjabi' },
  { code: 'ur', label: 'Urdu' },
  { code: 'ar', label: 'Arabic' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'es', label: 'Spanish' },
  { code: 'zh', label: 'Chinese' },
  { code: 'ja', label: 'Japanese' },
];

function extractVariableNames(promptText, firstMessageText) {
  const combined = `${promptText || ''} ${firstMessageText || ''}`;
  const regex = /\{\{([^}]+)\}\}/g;
  const seen = new Set();
  let match;
  while ((match = regex.exec(combined)) !== null) {
    const v = match[1]?.trim();
    if (v) seen.add(v);
  }
  return Array.from(seen).sort();
}

function InfoRow({ label, value, mono }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', fontWeight: 700 }}>
        {label}
      </div>
      <div className={mono ? 'code' : ''} style={{ fontSize: mono ? 12 : 13.5, color: 'var(--ink)', fontWeight: mono ? 400 : 600 }}>
        {value || '—'}
      </div>
    </div>
  );  
}

function VoiceModal({ open, currentVoiceId, onClose, onSelect, saving }) {
  const [activeTab, setActiveTab] = useState('saved');
  const [search, setSearch] = useState('');
  const [voices, setVoices] = useState([]);
  const [loadingVoices, setLoadingVoices] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const audioRef = useRef(null);
  const [playingId, setPlayingId] = useState('');
  const modalCardRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (modalCardRef.current && !modalCardRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open, onClose]);

  const tabs = [
    { id: 'saved', label: 'Library' },
    { id: 'personal', label: 'Personal' },
    { id: 'default', label: 'Built-in' },
    { id: 'explore', label: 'Explore' },
  ];

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoadingVoices(true);
      try {
        const data = await listVoices({ voiceType: activeTab, search });
        if (!cancelled) setVoices(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) setVoices([]);
      } finally {
        if (!cancelled) setLoadingVoices(false);
      }
    }, 250);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [open, activeTab, search]);

  useEffect(() => {
    if (!open) {
      if (audioRef.current) audioRef.current.pause();
      setPlayingId('');
      setSelectedVoice(null);
      setSearch('');
    }
  }, [open]);

  const togglePreview = (voice) => {
    if (!voice?.preview_url) return;
    if (!audioRef.current) audioRef.current = new Audio();
    if (playingId === voice.voice_id) {
      audioRef.current.pause();
      setPlayingId('');
      return;
    }
    audioRef.current.pause();
    audioRef.current.src = voice.preview_url;
    audioRef.current.play().catch(() => {});
    audioRef.current.onended = () => setPlayingId('');
    setPlayingId(voice.voice_id);
  };

  if (!open) return null;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,.45)', display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
    >
      <div ref={modalCardRef} style={{
        background: 'var(--card)', borderRadius: 'var(--r-xl)', width: '100%', maxWidth: 560,
        maxHeight: '80vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 24px 64px rgba(0,0,0,.22)', margin: '0 16px',
      }}>
        {/* header */}
        <div style={{ padding: '16px 18px 12px', borderBottom: '1px solid var(--line-2)', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--navy-800)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Mic size={15} color="#fff"/>
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14.5, color: 'var(--ink)' }}>Select Voice</div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 1 }}>Choose and preview before applying</div>
              </div>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: 'var(--muted)' }}>
              <X size={15}/>
            </button>
          </div>
          {/* tabs */}
          <div style={{ display: 'flex', gap: 5, marginBottom: 10 }}>
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                padding: '4px 12px', borderRadius: 20, border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 600,
                background: activeTab === tab.id ? 'var(--navy-800)' : 'var(--bg-soft)',
                color: activeTab === tab.id ? '#fff' : 'var(--muted)',
                transition: 'background .12s',
              }}>
                {tab.label}
              </button>
            ))}
          </div>
          {/* search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-soft)', border: '1px solid var(--line)', borderRadius: 'var(--r)', padding: '6px 11px' }}>
            <Search size={13} color="var(--muted)"/>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search voices…"
              style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 13, color: 'var(--ink)', width: '100%' }}
            />
          </div>
        </div>

        {/* list */}
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '8px 10px' }}>
          {loadingVoices ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0', color: 'var(--muted)', fontSize: 13, gap: 8 }}>
              <Clock size={15}/> Loading voices…
            </div>
          ) : voices.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)', fontSize: 13 }}>No voices found</div>
          ) : voices.map(voice => {
            const sel = selectedVoice?.voice_id === voice.voice_id;
            const cur = currentVoiceId === voice.voice_id;
            const playing = playingId === voice.voice_id;
            return (
              <div key={voice.voice_id} onClick={() => setSelectedVoice(voice)} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '8px 10px', borderRadius: 'var(--r)', marginBottom: 4, cursor: 'pointer',
                border: `1px solid ${sel ? 'var(--navy-800)' : cur ? 'var(--ok)' : 'var(--line)'}`,
                background: sel ? 'var(--bg-soft)' : 'transparent',
                transition: 'background .1s, border-color .1s',
              }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {voice.name}
                    </span>
                    {cur && <span className="chip ok" style={{ fontSize: 10, padding: '1px 6px', flexShrink: 0 }}>Active</span>}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {voice.category || voice.description || voice.labels?.accent || voice.voice_id}
                  </div>
                </div>
                {voice.preview_url && (
                  <button onClick={e => { e.stopPropagation(); togglePreview(voice); }} style={{
                    width: 28, height: 28, borderRadius: '50%', flexShrink: 0, cursor: 'pointer',
                    border: `1px solid ${playing ? 'var(--navy-800)' : 'var(--line)'}`,
                    background: playing ? 'var(--navy-800)' : 'var(--bg-soft)',
                    display: 'grid', placeItems: 'center',
                  }}>
                    {playing ? <X size={11} color="#fff"/> : <Play size={11} color="var(--muted)"/>}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* footer */}
        <div style={{ padding: '10px 14px', borderTop: '1px solid var(--line-2)', flexShrink: 0 }}>
          <button
            className="btn primary"
            disabled={!selectedVoice || saving}
            onClick={() => { if (selectedVoice) { onSelect(selectedVoice); onClose(); } }}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {saving ? <Clock size={14}/> : <Check size={14}/>}
            {saving ? 'Saving…' : selectedVoice ? `Use "${selectedVoice.name}"` : 'Select a voice above'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AgentsPage({ agentId, onChangeAgent }) {
  const [agent, setAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [dynVars, setDynVars] = useState({});
  const [saving, setSaving] = useState(false);

  // first message editing
  const [editingFirstMsg, setEditingFirstMsg] = useState(false);
  const [firstMsgDraft, setFirstMsgDraft] = useState('');
  const [savingFirstMsg, setSavingFirstMsg] = useState(false);

  // language multi-select
  const [langOpen, setLangOpen] = useState(false);
  const [selectedLangs, setSelectedLangs] = useState(['en']);
  const [savingLangs, setSavingLangs] = useState(false);
  const langRef = useRef(null);

  // voice selection
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [voiceName, setVoiceName] = useState('');
  const [savingVoice, setSavingVoice] = useState(false);

  // height matching
  const leftColRef = useRef(null);
  const [leftColHeight, setLeftColHeight] = useState(null);

  useEffect(() => {
    if (!leftColRef.current) return;
    const ro = new ResizeObserver(entries => {
      setLeftColHeight(entries[0].contentRect.height);
    });
    ro.observe(leftColRef.current);
    return () => ro.disconnect();
  }, [agent, editingFirstMsg]);

  // close lang dropdown on outside click
  useEffect(() => {
    if (!langOpen) return;
    const handler = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [langOpen]);

  const load = useCallback(async () => {
    if (!AGENT_ID) { setError('No agent ID configured (VITE_ELEVENLABS_AGENT_ID_CONTACTS).'); setLoading(false); return; }
    setLoading(true);
    setError(null);
    try {
      const data = await getAgent(AGENT_ID);
      setAgent(data);
      const loadedDynVars = data?.conversation_config?.agent?.dynamic_variables?.dynamic_variable_placeholders || {};
      const stringDynVars = Object.fromEntries(
        Object.entries(loadedDynVars).map(([k, v]) => [k, String(v || '')])
      );
      setDynVars(stringDynVars);
      const rawLang = data?.conversation_config?.agent?.language;
      if (Array.isArray(rawLang)) setSelectedLangs(rawLang);
      else if (rawLang) setSelectedLangs([rawLang]);
      const vid = data?.conversation_config?.tts?.voice_id;
      if (vid) {
        try { const vd = await getVoice(vid); setVoiceName(vd?.name || ''); } catch { setVoiceName(''); }
      }
    } catch (e) {
      setError(e.message || 'Failed to load agent');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const prompt = agent?.conversation_config?.agent?.prompt?.prompt || '';
  const firstMessage = agent?.conversation_config?.agent?.first_message || '';
  const voiceId = agent?.conversation_config?.tts?.voice_id || '';

  const variableNames = useMemo(() => extractVariableNames(prompt, firstMessage), [prompt, firstMessage]);
  const missingCount = variableNames.filter(n => !String(dynVars[n] || '').trim()).length;

  const saveDynVars = async () => {
    if (!agent) return;
    setSaving(true);
    try {
      const stringDynVars = Object.fromEntries(
        Object.entries(dynVars).map(([k, v]) => [k, String(v || '')])
      );
      await updateAgent(AGENT_ID, {
        name: agent.name,
        conversation_config: {
          ...agent.conversation_config,
          agent: {
            ...agent.conversation_config?.agent,
            dynamic_variables: { dynamic_variable_placeholders: stringDynVars },
          },
        },
      });
      toast('Dynamic variables saved', 'ok');
    } catch (e) {
      toast(e.message || 'Failed to save', 'err');
    } finally {
      setSaving(false);
    }
  };

  const saveFirstMessage = async () => {
    if (!agent) return;
    setSavingFirstMsg(true);
    try {
      const updated = await updateAgent(AGENT_ID, {
        name: agent.name,
        conversation_config: {
          ...agent.conversation_config,
          agent: {
            ...agent.conversation_config?.agent,
            first_message: firstMsgDraft,
          },
        },
      });
      setAgent(prev => ({
        ...prev,
        conversation_config: {
          ...prev.conversation_config,
          agent: { ...prev.conversation_config?.agent, first_message: firstMsgDraft },
        },
      }));
      toast('First message saved', 'ok');
      setEditingFirstMsg(false);
    } catch (e) {
      toast(e.message || 'Failed to save', 'err');
    } finally {
      setSavingFirstMsg(false);
    }
  };

  const saveLanguages = async () => {
    if (!agent) return;
    setSavingLangs(true);
    try {
      await updateAgent(AGENT_ID, {
        name: agent.name,
        conversation_config: {
          ...agent.conversation_config,
          agent: {
            ...agent.conversation_config?.agent,
            language: selectedLangs.length === 1 ? selectedLangs[0] : selectedLangs,
          },
        },
      });
      toast('Languages saved', 'ok');
      setLangOpen(false);
    } catch (e) {
      toast(e.message || 'Failed to save languages', 'err');
    } finally {
      setSavingLangs(false);
    }
  };

  const saveVoice = async (voice) => {
    if (!agent) return;
    setSavingVoice(true);
    try {
      await updateAgent(AGENT_ID, {
        name: agent.name,
        conversation_config: {
          ...agent.conversation_config,
          tts: {
            ...agent.conversation_config?.tts,
            voice_id: voice.voice_id,
          },
        },
      });
      setAgent(prev => ({
        ...prev,
        conversation_config: {
          ...prev.conversation_config,
          tts: { ...prev.conversation_config?.tts, voice_id: voice.voice_id },
        },
      }));
      setVoiceName(voice.name);
      toast('Voice updated', 'ok');
    } catch (e) {
      toast(e.message || 'Failed to save voice', 'err');
    } finally {
      setSavingVoice(false);
    }
  };

  const toggleLang = (code) => {
    setSelectedLangs(prev =>
      prev.includes(code) ? (prev.length > 1 ? prev.filter(c => c !== code) : prev) : [...prev, code]
    );
  };

  const langLabel = selectedLangs.length === 1
    ? (LANGUAGES.find(l => l.code === selectedLangs[0])?.label || selectedLangs[0])
    : `${selectedLangs.length} languages`;

  return (
    <div data-screen-label="Agents" style={{padding: "12px"}}>
      <div style={{ marginBottom: 16 }}>
        <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--text)' }}>
          AI Voice Agent
        </h1>
        <p style={{ margin: '4px 0 0 0', fontSize: 12, color: 'var(--muted)' }}>
          Manage and preview the ElevenLabs ConvAI agent for admissions and student support.
        </p>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button className="btn" onClick={load} disabled={loading}>
            <RefreshCw size={15}/> Refresh
          </button>
          <button
            className="btn primary"
            onClick={() => setShowPreview(true)}
            disabled={!agent}
            style={{ display: 'flex', alignItems: 'center', gap: 7 }}
          >
            <Play size={15}/> Preview agent
          </button>
        </div>
      </div>

      {loading && (
        <div className="card">
          <div className="empty">
            <div className="icoblock"><Clock size={18}/></div>
            Loading agent…
          </div>
        </div>
      )}

      {!loading && error && (
        <div className="card">
          <div className="empty">
            <div className="icoblock"><X size={18}/></div>
            {error}
            <button className="btn sm" style={{ marginTop: 10 }} onClick={load}>Retry</button>
          </div>
        </div>
      )}

      {!loading && !error && agent && (
        <>
          {/* Agent identity card */}
          <div className="card" style={{ marginBottom: 14 }}>
            <div className="card-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 14, flexShrink: 0,
                  background: 'var(--navy-800)', display: 'grid', placeItems: 'center',
                  boxShadow: '0 4px 16px rgba(22,36,71,.25)',
                }}>
                  <Bot size={24} color="#fff"/>
                </div>
                <div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 20, fontWeight: 700, color: 'var(--ink)', lineHeight: 1.2 }}>
                    {agent.name || 'Agent'}
                  </div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: 11.5, color: 'var(--muted)', marginTop: 3 }}>
                    {DEFAULT_AGENT_ID}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {onChangeAgent && (
                  <button
                    className="btn primary"
                    onClick={() => onChangeAgent(DEFAULT_AGENT_ID)}
                    style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12 }}
                  >
                    <Users size={13}/> Use in Dashboard
                  </button>
                )}
                <span className="chip ok"><span className="swatch"/>Active</span>
              </div>
            </div>
          </div>

          {/* Voice & Language card */}
          <div className="card" style={{ marginBottom: 14, padding: '16px 20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20 }} className="agent-grid">

              {/* Voice trigger */}
              <div>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', fontWeight: 700, marginBottom: 6 }}>
                  Voice
                </div>
                <button
                  onClick={() => setVoiceModalOpen(true)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 10, width: '100%',
                    background: 'var(--bg-soft)', border: '1px solid var(--line)',
                    borderRadius: 'var(--r)', padding: '10px 12px', cursor: 'pointer', textAlign: 'left',
                  }}
                >
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--navy-800)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Mic size={15} color="#fff"/>
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {voiceName || 'Select voice'}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 1, fontFamily: 'var(--mono)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {voiceId || 'Click to choose'}
                    </div>
                  </div>
                  <Edit size={13} color="var(--muted)"/>
                </button>
              </div>

              {/* Language multi-select */}
              <div style={{ position: 'relative' }} ref={langRef}>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)', fontWeight: 700, marginBottom: 6 }}>
                  Language
                </div>
                <button
                  onClick={() => setLangOpen(o => !o)}
                  style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    width: '100%', background: 'var(--bg-soft)', border: '1px solid var(--line)',
                    borderRadius: 'var(--r)', padding: '7px 10px', cursor: 'pointer',
                    fontSize: 13, fontWeight: 600, color: 'var(--ink)',
                  }}
                >
                  <span>{langLabel}</span>
                  {langOpen ? <ChevronUp size={13} color="var(--muted)"/> : <ChevronDown size={13} color="var(--muted)"/>}
                </button>

                {langOpen && (
                  <div style={{
                    position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 50,
                    background: 'var(--card)', border: '1px solid var(--line)',
                    borderRadius: 'var(--r-lg)', boxShadow: '0 8px 24px rgba(0,0,0,.12)',
                    marginTop: 4, overflow: 'hidden',
                  }}>
                    <div style={{ maxHeight: 220, overflowY: 'auto', padding: '6px 0' }}>
                      {LANGUAGES.map(lang => {
                        const checked = selectedLangs.includes(lang.code);
                        return (
                          <label key={lang.code} style={{
                            display: 'flex', alignItems: 'center', gap: 10,
                            padding: '7px 14px', cursor: 'pointer',
                            background: checked ? 'var(--bg-soft)' : 'transparent',
                            transition: 'background .12s',
                          }}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleLang(lang.code)}
                              style={{ accentColor: 'var(--navy-800)', width: 14, height: 14, cursor: 'pointer', flexShrink: 0 }}
                            />
                            <span style={{ fontSize: 13, color: 'var(--ink)', fontWeight: checked ? 600 : 400 }}>
                              {lang.label}
                            </span>
                            <span style={{ marginLeft: 'auto', fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted)' }}>
                              {lang.code}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                    <div style={{ padding: '8px 10px', borderTop: '1px solid var(--line-2)', display: 'flex', gap: 6 }}>
                      <button
                        className="btn primary"
                        onClick={saveLanguages}
                        disabled={savingLangs}
                        style={{ flex: 1, justifyContent: 'center', fontSize: 12 }}
                      >
                        {savingLangs ? <Clock size={12}/> : <Check size={12}/>}
                        {savingLangs ? 'Saving…' : 'Save'}
                      </button>
                      <button className="btn" onClick={() => setLangOpen(false)} style={{ fontSize: 12 }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr' }} className="agent-main-grid">
            {/* Left: first message stacked above system prompt */}
            <div ref={leftColRef} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {/* First message */}
              <div className="card">
                <div className="card-head">
                  <h3 className="section">First message</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {!editingFirstMsg && (
                      <button
                        className="btn sm"
                        onClick={() => { setFirstMsgDraft(firstMessage); setEditingFirstMsg(true); }}
                        style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}
                      >
                        <Edit size={12}/> Edit
                      </button>
                    )}
                    {!editingFirstMsg && <span className="chip info">Opening line</span>}
                  </div>
                </div>
                <div className="card-body">
                  {editingFirstMsg ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <textarea
                        className="input"
                        value={firstMsgDraft}
                        onChange={e => setFirstMsgDraft(e.target.value)}
                        rows={4}
                        style={{ resize: 'vertical', fontSize: 13.5, lineHeight: 1.65, width: '100%', boxSizing: 'border-box' }}
                      />
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button
                          className="btn"
                          onClick={() => setEditingFirstMsg(false)}
                          style={{ fontSize: 12 }}
                        >
                          Cancel
                        </button>
                        <button
                          className="btn primary"
                          onClick={saveFirstMessage}
                          disabled={savingFirstMsg}
                          style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12 }}
                        >
                          {savingFirstMsg ? <Clock size={12}/> : <Check size={12}/>}
                          {savingFirstMsg ? 'Saving…' : 'Save'}
                        </button>
                      </div>
                    </div>
                  ) : firstMessage ? (
                    <div style={{
                      background: 'var(--bg-soft)', border: '1px solid var(--line)', borderRadius: 10,
                      padding: '12px 14px', fontSize: 13.5, color: 'var(--ink)', lineHeight: 1.65,
                    }}>
                      {firstMessage}
                    </div>
                  ) : (
                    <div style={{ color: 'var(--muted)', fontSize: 13 }}>No first message configured.</div>
                  )}
                </div>
              </div>

              {/* System prompt */}
              <div className="card">
                <div className="card-head">
                  <h3 className="section">System prompt</h3>
                  {prompt && (
                    <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted)' }}>
                      {prompt.length.toLocaleString()} chars
                    </span>
                  )}
                </div>
                <div className="card-body" style={{ padding: 0 }}>
                  {prompt ? (
                    <pre style={{
                      fontFamily: 'var(--mono)', fontSize: 12, lineHeight: 1.7, color: 'var(--ink-2)',
                      whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                      maxHeight: 420, overflowY: 'auto', margin: 0,
                      padding: '14px 18px',
                    }}>
                      {prompt}
                    </pre>
                  ) : (
                    <div style={{ padding: '14px 18px', color: 'var(--muted)', fontSize: 13 }}>
                      No system prompt configured.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: dynamic variables */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', height: leftColHeight || 'auto', boxSizing: 'border-box' }}>
              <div className="card-head">
                <h3 className="section">Dynamic variables</h3>
                {variableNames.length > 0 && (
                  <span className={missingCount > 0 ? 'chip warn' : 'chip ok'}>
                    <span className="swatch"/>
                    {variableNames.length - missingCount}/{variableNames.length} filled
                  </span>
                )}
              </div>

              {/* scrollable variables list */}
              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                {variableNames.length === 0 ? (
                  <div style={{ color: 'var(--muted)', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>
                    No <code style={{ fontFamily: 'var(--mono)', background: 'var(--bg-soft)', padding: '1px 5px', borderRadius: 4 }}>{'{{variable}}'}</code> placeholders found in the prompt.
                  </div>
                ) : variableNames.map(name => {
                  const val = dynVars[name] || '';
                  const filled = Boolean(String(val).trim());
                  return (
                    <div key={name}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <label style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: 'var(--ink)' }}>
                          {`{{${name}}}`}
                        </label>
                        <span style={{
                          width: 8, height: 8, borderRadius: '50%', display: 'inline-block', flexShrink: 0,
                          background: filled ? 'var(--ok)' : 'var(--warn)',
                        }}/>
                      </div>
                      <input
                        className="input"
                        value={val}
                        onChange={e => setDynVars(v => ({ ...v, [name]: e.target.value }))}
                        placeholder={`Value for ${name}`}
                      />
                    </div>
                  );
                })}
              </div>

              {/* save button pinned to bottom */}
              {variableNames.length > 0 && (
                <div style={{ padding: '12px 18px', borderTop: '1px solid var(--line-2)', flexShrink: 0 }}>
                  <button
                    className="btn primary"
                    onClick={saveDynVars}
                    disabled={saving}
                    style={{ width: '100%', justifyContent: 'center' }}
                  >
{saving ? <Clock size={14}/> : <Check size={14}/>}
                    {saving ? 'Saving…' : 'Save variables'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <VoiceModal
        open={voiceModalOpen}
        currentVoiceId={voiceId}
        onClose={() => setVoiceModalOpen(false)}
        onSelect={saveVoice}
        saving={savingVoice}
      />

      <AgentPreviewModal
        open={showPreview}
        onClose={() => setShowPreview(false)}
        agentId={AGENT_ID}
        agentName={agent?.name}
        promptText={prompt}
        firstMessage={firstMessage}
        initialDynamicVariables={dynVars}
      />
    </div>
  );
}

