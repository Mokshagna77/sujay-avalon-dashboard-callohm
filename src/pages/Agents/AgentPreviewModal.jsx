import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ConversationProvider, useConversation } from '@elevenlabs/react'
import { X, Info, Clock, Mic, Play } from 'lucide-react'
import { getSignedUrl } from '../../api/agents'

function hexToRgb(hex) {
  const normalized = String(hex || '#162447').replace('#', '')
  const expanded = normalized.length === 3
    ? normalized.split('').map((v) => v + v).join('')
    : normalized
  const parsed = Number.parseInt(expanded, 16)
  return { r: (parsed >> 16) & 255, g: (parsed >> 8) & 255, b: parsed & 255 }
}

function DottedSphere({ color, sphereMode, getInputFreq, getOutputFreq }) {
  const canvasRef = useRef(null)
  const stateRef = useRef({ color, sphereMode, getInputFreq, getOutputFreq })

  useEffect(() => { stateRef.current = { color, sphereMode, getInputFreq, getOutputFreq } }, [color, sphereMode, getInputFreq, getOutputFreq])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let dpr = 1, frame = 0

    const resize = () => {
      const p = canvas.parentElement
      if (!p) return
      dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1))
      canvas.width = Math.floor(p.clientWidth * dpr)
      canvas.height = Math.floor(p.clientHeight * dpr)
      canvas.style.width = `${p.clientWidth}px`
      canvas.style.height = `${p.clientHeight}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const totalDots = 860
    const phi = Math.PI * (3 - Math.sqrt(5))
    const dots = Array.from({ length: totalDots }, (_, i) => {
      const y = 1 - (i / (totalDots - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const theta = phi * i
      return { x: Math.cos(theta) * r, y, z: Math.sin(theta) * r, theta }
    })

    const lerp = (a, b, t) => a + (b - a) * t
    const easeOut = (v) => 1 - Math.pow(1 - v, 3)
    const getBandEnergy = (data) => {
      if (!data?.length) return 0
      const from = 4, to = Math.min(data.length, 96)
      if (to <= from) return 0
      let s = 0, c = 0
      for (let i = from; i < to; i++) { const v = data[i] / 255; s += v * v; c++ }
      return Math.pow(Math.sqrt(s / Math.max(1, c)), 0.7)
    }

    let currentColor = hexToRgb(color)
    let energySlow = 0.028, pulse = 0.975, modeIntensity = 0, talkIntensity = 0
    let rotationSpeed = 0.06, inputFast = 0, outputFast = 0, noiseFloor = 0.06
    let voiceActivity = 0, speakingHold = 0, time = 0, lastTs = performance.now()

    const render = () => {
      const now = performance.now()
      const delta = Math.min(0.033, Math.max(0.008, (now - lastTs) / 1000))
      lastTs = now

      const { color: ac, sphereMode: am, getInputFreq: gi, getOutputFreq: go } = stateRef.current
      const tc = hexToRgb(ac)
      currentColor = { r: lerp(currentColor.r, tc.r, 0.015), g: lerp(currentColor.g, tc.g, 0.015), b: lerp(currentColor.b, tc.b, 0.015) }

      let rawIn = 0, rawOut = 0
      try { rawIn = getBandEnergy(gi?.()) } catch { rawIn = 0 }
      try { rawOut = getBandEnergy(go?.()) } catch { rawOut = 0 }

      inputFast = lerp(inputFast, rawIn, rawIn > inputFast ? 0.18 : 0.07)
      outputFast = lerp(outputFast, rawOut, rawOut > outputFast ? 0.2 : 0.08)

      if (am === 'listening') noiseFloor = lerp(noiseFloor, inputFast, 0.01)
      const threshold = Math.min(0.38, noiseFloor + 0.1)
      voiceActivity = inputFast > threshold ? Math.min(voiceActivity + 1, 16) : Math.max(voiceActivity - 2, 0)
      const gatedInput = voiceActivity >= 10 ? inputFast : 0

      if (am === 'speaking') speakingHold = 10
      else speakingHold = Math.max(0, speakingHold - 1)
      const speakingStable = am === 'speaking' || speakingHold > 0

      modeIntensity = lerp(modeIntensity, am === 'idle' ? 0 : 1, 0.06)
      talkIntensity = lerp(talkIntensity, speakingStable ? 1 : 0, 0.08)

      const audioEnergy = speakingStable ? outputFast : gatedInput
      const idleEnergy = 0.028 + Math.sin(time * 0.6) * 0.006
      energySlow = lerp(energySlow, lerp(idleEnergy, Math.max(audioEnergy, 0.05), modeIntensity), 0.08)
      pulse = lerp(pulse, 0.975 + energySlow * 0.09, 0.05)
      rotationSpeed = lerp(rotationSpeed, lerp(0.06, 0.1, modeIntensity), 0.04)

      const W = (canvas.width / dpr) || canvas.clientWidth
      const H = (canvas.height / dpr) || canvas.clientHeight
      ctx.clearRect(0, 0, W, H)

      const cx = W / 2, cy = H * 0.55
      const baseR = Math.min(W, H) * 0.34 * (0.25 + easeOut(Math.min(1, time / 2)) * 0.75)
      const R = baseR * lerp(1, 1.07, talkIntensity * modeIntensity) * pulse
      const rotY = time * rotationSpeed, rotX = time * 0.022
      const wavePhase = time * 0.55
      const waveAmt = Math.min(0.03, lerp(0.012, 0.026, modeIntensity) + energySlow * 0.018)
      const dim = lerp(1, 0.55, talkIntensity * modeIntensity)
      const bR = currentColor.r * dim, bG = currentColor.g * dim, bB = currentColor.b * dim

      dots.forEach((dot, i) => {
        const rs = 1 + Math.sin(wavePhase + dot.theta * 1.25) * waveAmt + Math.sin(wavePhase * 0.7 + dot.y * 4.2) * waveAmt * 0.7
        let x = dot.x * rs, y = dot.y * rs, z = dot.z * rs
        let ny = y * Math.cos(rotX) - z * Math.sin(rotX), nz = y * Math.sin(rotX) + z * Math.cos(rotX)
        y = ny; z = nz
        let nx = x * Math.cos(rotY) - z * Math.sin(rotY); nz = x * Math.sin(rotY) + z * Math.cos(rotY)
        x = nx; z = nz
        const cz = Math.max(R * 4, 300), wz = z * R
        if (wz < -cz + 1) return
        const scale = cz / (cz + wz)
        const px = cx + x * R * scale, py = cy + y * R * scale
        const alpha = Math.max(0.15, (-z + 1) / 2.2)
        const v = (i % 4) * 8
        ctx.fillStyle = `rgba(${Math.round(Math.min(255, bR + v * 0.3))},${Math.round(Math.min(255, bG - v * 0.1))},${Math.round(Math.min(255, bB + v * 0.2))},${alpha})`
        ctx.beginPath()
        ctx.arc(px, py, scale * 1.75, 0, Math.PI * 2)
        ctx.fill()
      })

      time += delta
      frame = window.requestAnimationFrame(render)
    }

    frame = window.requestAnimationFrame(render)
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener('resize', resize) }
  }, [])

  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
}

function extractVariables(promptText, firstMessageText, existingValues = {}) {
  const combined = `${promptText || ''} ${firstMessageText || ''}`
  const regex = /\{\{([^}]+)\}\}/g
  const values = new Set(Object.keys(existingValues || {}))
  let match
  while ((match = regex.exec(combined)) !== null) {
    const v = match[1]?.trim()
    if (v) values.add(v)
  }
  return Array.from(values).sort((a, b) => a.localeCompare(b))
}

function AgentPreviewModalInner({
  open,
  onClose,
  agentId,
  agentName,
  promptText = '',
  firstMessage = '',
  initialDynamicVariables = {},
  hasUnsavedChanges = false,
}) {
  const [dynamicVariables, setDynamicVariables] = useState(initialDynamicVariables)
  const [errorMessage, setErrorMessage] = useState('')
  const [transcript, setTranscript] = useState([])
  const [isMuted, setIsMuted] = useState(false)
  const [activePanel, setActivePanel] = useState('variables')
  const transcriptEndRef = useRef(null)
  const conversationRef = useRef(null)

  const variableNames = useMemo(
    () => extractVariables(promptText, firstMessage, initialDynamicVariables),
    [promptText, firstMessage, initialDynamicVariables],
  )

  useEffect(() => {
    if (!open) return
    setDynamicVariables(initialDynamicVariables)
    setErrorMessage('')
    setTranscript([])
    setIsMuted(false)
    setActivePanel('variables')
  }, [open])

  const missingVariables = useMemo(
    () => variableNames.filter((n) => !String(dynamicVariables?.[n] || '').trim()),
    [dynamicVariables, variableNames],
  )
  const filledVariables = variableNames.length - missingVariables.length

  const voiceConversation = useConversation({
    micMuted: isMuted,
    onConnect: () => setErrorMessage(''),
    onDisconnect: () => setIsMuted(false),
    onMessage: (message) => {
      if (!message?.message) return
      setTranscript((cur) => [...cur, { role: message.source === 'user' ? 'user' : 'agent', text: message.message }])
    },
    onError: (error) => {
      setErrorMessage(typeof error === 'string' ? error : error?.message || 'Preview connection failed.')
    },
  })

  const isConnected = voiceConversation.status === 'connected'
  const isConnecting = voiceConversation.status === 'connecting'
  const sphereMode = isConnected ? (voiceConversation.isSpeaking ? 'speaking' : 'listening') : 'idle'
  const canStart = Boolean(agentId) && missingVariables.length === 0

  useEffect(() => { conversationRef.current = voiceConversation }, [voiceConversation])

  useEffect(() => () => {
    if (conversationRef.current?.status === 'connected') conversationRef.current.endSession().catch(() => {})
  }, [])

  useEffect(() => {
    if (!open && voiceConversation.status === 'connected') voiceConversation.endSession().catch(() => {})
  }, [open, voiceConversation])

  useEffect(() => { transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [transcript])

  const getInputFreq = useCallback(() => voiceConversation.getInputByteFrequencyData?.(), [voiceConversation])
  const getOutputFreq = useCallback(() => voiceConversation.getOutputByteFrequencyData?.(), [voiceConversation])

  async function handleTogglePreview() {
    if (isConnected) { await voiceConversation.endSession(); return }
    try {
      setErrorMessage('')
      setTranscript([])
      if (!window.isSecureContext) throw new Error('Preview requires HTTPS or localhost.')
      if (!navigator?.mediaDevices?.getUserMedia) throw new Error('Microphone access is not available in this browser.')
      const res = await getSignedUrl(agentId)
      if (!res?.signed_url) throw new Error('Failed to create signed preview session.')
      const values = variableNames.length > 0 ? Object.fromEntries(
        variableNames.map(name => [name, String(dynamicVariables?.[name] || '')])
      ) : undefined
      await voiceConversation.startSession({ signedUrl: res.signed_url, ...(values ? { dynamicVariables: values } : {}) })
    } catch (err) {
      setErrorMessage(err?.message || 'Failed to start preview.')
    }
  }

  const recentTranscript = transcript.slice(-6)
  const latestAgent = [...transcript].reverse().find((e) => e.role === 'agent')
  const latestUser = [...transcript].reverse().find((e) => e.role === 'user')

  // sphere color: use navy when idle, gold when speaking
  const sphereColor = isConnected ? (voiceConversation.isSpeaking ? '#c8a55b' : '#162447') : '#162447'

  if (!open) return null

  return (
    <>
      <div
        onClick={onClose}
        style={{
          position: 'fixed', inset: 0, background: 'rgba(11,20,40,.6)',
          backdropFilter: 'blur(4px)', zIndex: 90,
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed', inset: 0, zIndex: 91,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}
      >
        <div style={{
          width: '100%', maxWidth: 1100, height: 'min(92vh, 740px)',
          background: 'var(--card)', borderRadius: 16,
          boxShadow: '0 40px 80px -20px rgba(11,20,40,.5)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          border: '1px solid var(--line)',
        }}>
          {/* Header */}
          <div style={{
            padding: '14px 20px', borderBottom: '1px solid var(--line)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
            background: 'var(--bg-soft)', flexShrink: 0,
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: isConnected ? '#22c55e' : isConnecting ? '#3b82f6' : 'var(--muted)',
                    display: 'inline-block',
                  }} />
                  <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--muted)' }}>
                    {isConnected ? (voiceConversation.isSpeaking ? 'Speaking' : 'Listening') : isConnecting ? 'Connecting…' : 'Ready'}
                  </span>
                </div>
                {hasUnsavedChanges && (
                  <span style={{
                    fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em',
                    background: 'var(--gold-50)', color: 'var(--gold-700)', border: '1px solid var(--gold-200)',
                    padding: '2px 8px', borderRadius: 20,
                  }}>
                    Preview uses last saved agent
                  </span>
                )}
              </div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 18, fontWeight: 600, color: 'var(--ink)', marginTop: 4, lineHeight: 1.2 }}>
                {agentName || 'Agent Preview'}
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                Test the live voice preview and update runtime variables.
              </div>
            </div>
            <button
              onClick={onClose}
              className="btn"
              style={{ flexShrink: 0, padding: '6px 10px' }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Body */}
          <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', minHeight: 0, flex: 1 }}>
            {/* Left: sphere + controls */}
            <div style={{
              position: 'relative', display: 'flex', flexDirection: 'column',
              borderRight: '1px solid var(--line)', overflow: 'hidden',
              background: 'radial-gradient(circle at top, color-mix(in srgb, var(--navy-800) 8%, transparent) 0%, var(--bg-soft) 60%, var(--card) 100%)',
            }}>
              {/* Sphere area */}
              <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
                <DottedSphere
                  color={sphereColor}
                  sphereMode={sphereMode}
                  getInputFreq={getInputFreq}
                  getOutputFreq={getOutputFreq}
                />

                {/* Error */}
                {errorMessage && (
                  <div style={{
                    position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
                    width: 'min(90%, 420px)', zIndex: 2,
                    background: 'var(--card)', border: '1px solid #efc6c6',
                    borderRadius: 10, padding: '10px 14px',
                    fontSize: 13, color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: 8,
                  }}>
                    <Info size={14} /> {errorMessage}
                  </div>
                )}

                {/* Live captions */}
                {isConnected && (latestAgent || latestUser) && (
                  <div style={{
                    position: 'absolute', bottom: 12, left: 12, zIndex: 2,
                    maxWidth: 'min(92%, 300px)', display: 'flex', flexDirection: 'column', gap: 8,
                  }}>
                    {latestAgent && (
                      <div style={{
                        background: 'var(--card)', border: '1px solid var(--line)',
                        borderRadius: 12, padding: '8px 12px',
                        boxShadow: '0 4px 12px rgba(11,20,40,.12)',
                      }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--navy-800)', marginBottom: 3 }}>Agent</div>
                        <div style={{ fontSize: 12.5, color: 'var(--ink)', lineHeight: 1.5 }}>{latestAgent.text}</div>
                      </div>
                    )}
                    {latestUser && (
                      <div style={{
                        background: 'var(--navy-800)', borderRadius: 12, padding: '8px 12px',
                        boxShadow: '0 4px 12px rgba(11,20,40,.2)',
                      }}>
                        <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em', color: 'rgba(255,255,255,.55)', marginBottom: 3 }}>You</div>
                        <div style={{ fontSize: 12.5, color: '#fff', lineHeight: 1.5 }}>{latestUser.text}</div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Controls bar */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12,
                padding: '14px 16px', borderTop: '1px solid var(--line-2)',
                background: 'var(--card)', flexShrink: 0,
              }}>
                {isConnecting && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 600, color: 'var(--navy-800)' }}>
                    <Clock size={16} /> Connecting…
                  </div>
                )}

                {isConnected && (
                  <>
                    <button
                      onClick={() => setIsMuted((m) => !m)}
                      style={{
                        width: 44, height: 44, borderRadius: '50%',
                        border: isMuted ? '2px solid var(--navy-800)' : '2px solid var(--line)',
                        background: isMuted ? 'var(--navy-800)' : 'var(--card)',
                        color: isMuted ? '#fff' : 'var(--ink)',
                        display: 'grid', placeItems: 'center', cursor: 'pointer',
                        transition: 'all .15s',
                      }}
                      title={isMuted ? 'Unmute' : 'Mute'}
                    >
                      <Mic size={18} />
                    </button>
                    <button
                      onClick={handleTogglePreview}
                      style={{
                        width: 44, height: 44, borderRadius: '50%',
                        border: '2px solid #ef4444',
                        background: '#ef4444', color: '#fff',
                        display: 'grid', placeItems: 'center', cursor: 'pointer',
                        transition: 'all .15s',
                      }}
                      title="End call"
                    >
                      <X size={18} />
                    </button>
                  </>
                )}

                {!isConnected && !isConnecting && (
                  <button
                    onClick={handleTogglePreview}
                    disabled={!canStart}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '10px 24px', borderRadius: 30, border: 'none',
                      background: canStart ? 'var(--navy-800)' : 'var(--bg-soft)',
                      color: canStart ? '#fff' : 'var(--muted)',
                      fontWeight: 700, fontSize: 14, cursor: canStart ? 'pointer' : 'not-allowed',
                      boxShadow: canStart ? '0 4px 16px rgba(22,36,71,.35)' : 'none',
                      transition: 'all .15s',
                    }}
                  >
                    <Play size={16} color={canStart ? '#fff' : 'currentColor'} />
                    Start Preview
                  </button>
                )}

                {!canStart && !isConnected && !isConnecting && missingVariables.length > 0 && (
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                    Fill {missingVariables.length} variable{missingVariables.length > 1 ? 's' : ''} to start
                  </div>
                )}
              </div>
            </div>

            {/* Right: variables + transcript */}
            <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
              {/* Tabs */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '10px 16px', borderBottom: '1px solid var(--line)', flexShrink: 0,
              }}>
                {[
                  { id: 'variables', label: 'Variables', count: variableNames.length },
                  { id: 'transcript', label: 'Transcript', count: transcript.length },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActivePanel(tab.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '5px 12px', borderRadius: 20, border: 'none', cursor: 'pointer',
                      background: activePanel === tab.id ? 'var(--navy-800)' : 'var(--bg-soft)',
                      color: activePanel === tab.id ? '#fff' : 'var(--muted)',
                      fontSize: 12, fontWeight: 600, transition: 'all .12s',
                    }}
                  >
                    {tab.label}
                    <span style={{
                      padding: '1px 6px', borderRadius: 10,
                      background: activePanel === tab.id ? 'rgba(255,255,255,.18)' : 'var(--line)',
                      fontSize: 10, fontWeight: 700,
                    }}>
                      {tab.count}
                    </span>
                  </button>
                ))}
                <div style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--muted)' }}>
                  {activePanel === 'variables'
                    ? `${filledVariables}/${variableNames.length} filled`
                    : `${transcript.length} messages`}
                </div>
              </div>

              {/* Panel content */}
              <div style={{ flex: 1, overflowY: 'auto', padding: 16, minHeight: 0 }}>
                {activePanel === 'variables' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {variableNames.length === 0 ? (
                      <div style={{
                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                        justifyContent: 'center', padding: '40px 0', textAlign: 'center',
                      }}>
                        <div style={{ fontSize: 13, color: 'var(--ink-2)', fontWeight: 600 }}>No dynamic variables</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>
                          This agent has no <code style={{ fontFamily: 'var(--mono)', background: 'var(--bg-soft)', padding: '1px 5px', borderRadius: 4 }}>{'{{variable}}'}</code> placeholders.
                        </div>
                      </div>
                    ) : variableNames.map((name) => {
                      const val = dynamicVariables?.[name] || ''
                      const filled = Boolean(String(val).trim())
                      return (
                        <div key={name}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                            <label style={{ fontFamily: 'var(--mono)', fontSize: 12, fontWeight: 600, color: 'var(--ink)' }}>
                              {`{{${name}}}`}
                            </label>
                            <span style={{
                              width: 8, height: 8, borderRadius: '50%',
                              background: filled ? '#22c55e' : '#f59e0b', display: 'inline-block',
                            }} />
                          </div>
                          <input
                            className="input"
                            value={val}
                            onChange={(e) => setDynamicVariables((cur) => ({ ...cur, [name]: e.target.value }))}
                            placeholder={`Enter value for ${name}`}
                          />
                        </div>
                      )
                    })}
                  </div>
                )}
                {activePanel === 'transcript' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {recentTranscript.length === 0 ? (
                      <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)', fontSize: 13 }}>
                        Start a preview to see the transcript here.
                      </div>
                    ) : recentTranscript.map((entry, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '10px 12px', borderRadius: 12, fontSize: 13, lineHeight: 1.55,
                          background: entry.role === 'agent' ? 'var(--bg-soft)' : 'var(--navy-800)',
                          color: entry.role === 'agent' ? 'var(--ink)' : '#fff',
                          border: entry.role === 'agent' ? '1px solid var(--line)' : 'none',
                        }}
                      >
                        <div style={{
                          fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.08em',
                          marginBottom: 4,
                          color: entry.role === 'agent' ? 'var(--navy-800)' : 'rgba(255,255,255,.55)',
                        }}>
                          {entry.role === 'agent' ? 'Agent' : 'You'}
                        </div>
                        {entry.text}
                      </div>
                    ))}
                    <div ref={transcriptEndRef} />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default function AgentPreviewModal(props) {
  if (!props.open) return null
  return (
    <ConversationProvider>
      <AgentPreviewModalInner {...props} />
    </ConversationProvider>
  )
}
