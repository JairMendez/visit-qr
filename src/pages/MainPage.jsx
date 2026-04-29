import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import { QRCodeSVG } from 'qrcode.react'
import {
  PieChart, Pie, Cell, Tooltip, BarChart, Bar,
  XAxis, YAxis, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts'

const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

const getIniciales = (nombre, apellidos) =>
  `${nombre?.charAt(0) || ''}${apellidos?.charAt(0) || ''}`.toUpperCase()

export default function MainPage() {
  const [vista, setVista] = useState('visitante')
  const [darkMode, setDarkMode] = useState(false)
  const [visitas, setVisitas] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [form, setForm] = useState({ codigo: '', nombre: '', apellidos: '', motivo: '' })
  const [loading, setLoading] = useState(false)
  const [exito, setExito] = useState(false)

  const QR_URL = `${window.location.origin}/formulario`

  const fetchVisitas = async () => {
    const { data } = await supabase.from('visitas').select('*').order('created_at', { ascending: false })
    if (data) setVisitas(data)
  }

  useEffect(() => {
    fetchVisitas()
    const channel = supabase.channel('visitas-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'visitas' }, fetchVisitas)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.codigo || !form.nombre || !form.apellidos || !form.motivo) {
      alert('Por favor completa todos los campos')
      return
    }
    setLoading(true)
    const { error } = await supabase.from('visitas').insert([{ ...form, estado: 'Pendiente' }])
    setLoading(false)
    if (error) alert('Error al registrar')
    else { setExito(true); setForm({ codigo: '', nombre: '', apellidos: '', motivo: '' }) }
  }

  const cambiarEstado = async (id, nuevoEstado) => {
    await supabase.from('visitas').update({ estado: nuevoEstado }).eq('id', id)
    fetchVisitas()
  }

  const visitasFiltradas = busqueda
    ? visitas.filter(v =>
        v.codigo.toLowerCase().includes(busqueda.toLowerCase()) ||
        `${v.nombre} ${v.apellidos}`.toLowerCase().includes(busqueda.toLowerCase()))
    : visitas

  const total = visitas.length
  const pendientes = visitas.filter(v => v.estado === 'Pendiente').length
  const completadas = visitas.filter(v => v.estado === 'Completado').length
  const tasa = total === 0 ? 0 : Math.round((completadas / total) * 100)

  const pieData = [
    { name: 'Completado', value: completadas, color: '#10b981' },
    { name: 'Pendiente', value: pendientes, color: '#f59e0b' },
  ].filter(d => d.value > 0)

  const diasData = DIAS.map((dia, i) => ({
    name: dia,
    visitas: visitas.filter(v => new Date(v.created_at).getDay() === i).length
  }))

  const BAR_COLORS = ['#4f46e5', '#06b6d4', '#8b5cf6', '#ec4899']

  // COLORES TEMA
  const d = darkMode
  const bg = d ? 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)' : 'linear-gradient(135deg, #f0f4ff 0%, #faf5ff 50%, #f0f9ff 100%)'
  const navBg = d ? 'rgba(15,23,42,0.85)' : 'rgba(255,255,255,0.85)'
  const cardBg = d ? '#1e293b' : '#ffffff'
  const cardBorder = d ? '#334155' : '#e2e8f0'
  const text = d ? '#f1f5f9' : '#0f172a'
  const textMuted = d ? '#94a3b8' : '#64748b'
  const inputBg = d ? '#0f172a' : '#ffffff'
  const inputBorder = d ? '#334155' : '#e2e8f0'

  const inputStyle = {
    width: '100%', padding: '11px 14px', borderRadius: '10px',
    border: `1.5px solid ${inputBorder}`, fontSize: '14px',
    backgroundColor: inputBg, color: text, boxSizing: 'border-box',
    outline: 'none', transition: 'border 0.2s',
    fontFamily: 'system-ui, sans-serif'
  }

  const cardStyle = {
    backgroundColor: cardBg, borderRadius: '16px', padding: '24px',
    border: `1px solid ${cardBorder}`,
    boxShadow: d ? '0 4px 24px rgba(0,0,0,0.3)' : '0 4px 24px rgba(79,70,229,0.07)'
  }

  return (
    <div style={{ minHeight: '100vh', background: bg, fontFamily: 'system-ui, sans-serif' }}>

      {/* NAVBAR */}
      <nav style={{
        backgroundColor: navBg,
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${cardBorder}`,
        padding: '0 32px', height: '64px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              width: '42px', height: '42px', borderRadius: '12px',
              background: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '20px', boxShadow: '0 4px 14px rgba(79,70,229,0.4)'
            }}>🎓</div>
          </div>
          <div>
            <div style={{ fontWeight: '700', fontSize: '15px', color: text, lineHeight: 1.2 }}>
              Sistema de Registro de Visitas
            </div>
            <div style={{ fontSize: '11px', color: textMuted }}>
              Entidad Educativa · Control de accesos
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            backgroundColor: '#d1fae5', color: '#059669',
            padding: '6px 14px', borderRadius: '20px',
            fontSize: '12px', fontWeight: '600'
          }}>
            🛡️ Sistema activo
          </div>
          <button onClick={() => setDarkMode(!darkMode)} style={{
            width: '36px', height: '36px', borderRadius: '50%',
            border: `1px solid ${cardBorder}`,
            backgroundColor: inputBg, cursor: 'pointer',
            fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </nav>

      {/* MAIN */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>

        {/* HEADER + TABS */}
        <div style={{
          display: 'flex', justifyContent: 'space-between',
          alignItems: 'flex-end', marginBottom: '32px',
          flexWrap: 'wrap', gap: '16px'
        }}>
          <div>
            <h2 style={{ fontSize: '30px', fontWeight: '800', color: text, margin: 0, lineHeight: 1.2 }}>
              Bienvenido, <span style={{
                background: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
              }}>visitante</span>
            </h2>
            <p style={{ color: textMuted, marginTop: '6px', fontSize: '14px' }}>
              Registra tu visita o consulta el panel administrativo.
            </p>
          </div>
          <div style={{
            display: 'flex', gap: '4px', padding: '4px',
            backgroundColor: d ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)',
            borderRadius: '12px'
          }}>
            {[
              { key: 'visitante', label: '👤 Visitante' },
              { key: 'admin', label: '⚙️ Administrador' }
            ].map(tab => (
              <button key={tab.key} onClick={() => setVista(tab.key)} style={{
                padding: '9px 18px', borderRadius: '9px', border: 'none',
                cursor: 'pointer', fontWeight: '600', fontSize: '13px',
                backgroundColor: vista === tab.key ? cardBg : 'transparent',
                color: vista === tab.key ? text : textMuted,
                boxShadow: vista === tab.key ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s'
              }}>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* VISTA VISITANTE */}
        {vista === 'visitante' && (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '24px' }}>

            {/* QR CARD */}
            <div style={{
              ...cardStyle,
              background: d
                ? 'linear-gradient(135deg, #1e293b 0%, #1e1b4b 100%)'
                : 'linear-gradient(135deg, #f0f4ff 0%, #e0f2fe 100%)',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              textAlign: 'center', gap: '16px', padding: '40px 32px',
              position: 'relative', overflow: 'hidden'
            }}>
              <div style={{
                position: 'absolute', top: '-60px', right: '-60px',
                width: '180px', height: '180px', borderRadius: '50%',
                background: 'rgba(79,70,229,0.15)', filter: 'blur(40px)'
              }} />
              <div style={{
                position: 'absolute', bottom: '-60px', left: '-60px',
                width: '180px', height: '180px', borderRadius: '50%',
                background: 'rgba(6,182,212,0.1)', filter: 'blur(40px)'
              }} />
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px',
                backgroundColor: d ? 'rgba(79,70,229,0.2)' : '#e0e7ff',
                color: '#4f46e5', padding: '6px 14px', borderRadius: '20px',
                fontSize: '12px', fontWeight: '600', position: 'relative'
              }}>
                📱 Acceso rápido
              </div>
              <div style={{
                backgroundColor: d ? '#0f172a' : '#ffffff',
                borderRadius: '20px', padding: '24px',
                boxShadow: '0 8px 32px rgba(79,70,229,0.15)',
                border: `1px solid ${d ? 'rgba(79,70,229,0.3)' : 'rgba(79,70,229,0.1)'}`,
                position: 'relative'
              }}>
                <QRCodeSVG
                  value={QR_URL} size={180}
                  fgColor={d ? '#818cf8' : '#4f46e5'}
                  bgColor="transparent" level="H"
                />
              </div>
              <div style={{ position: 'relative' }}>
                <p style={{ fontWeight: '700', fontSize: '16px', color: text, margin: '0 0 6px' }}>
                  Escanea para registrarte
                </p>
                <p style={{ color: textMuted, fontSize: '13px', margin: 0 }}>
                  O completa el formulario para registrar tu visita manualmente.
                </p>
              </div>
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px',
                width: '100%', position: 'relative'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: textMuted, fontSize: '12px' }}>
                  <span style={{ color: '#10b981' }}>✅</span> Datos seguros
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: textMuted, fontSize: '12px' }}>
                  <span style={{ color: '#4f46e5' }}>⏱️</span> Registro en 30s
                </div>
              </div>
            </div>

            {/* FORMULARIO */}
            <div style={cardStyle}>
              {exito ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <div style={{ fontSize: '64px', marginBottom: '16px' }}>✅</div>
                  <h2 style={{ color: '#10b981', margin: '0 0 8px', fontSize: '22px' }}>¡Visita Registrada!</h2>
                  <p style={{ color: textMuted, margin: '0 0 24px' }}>Tu visita fue registrada exitosamente</p>
                  <button onClick={() => setExito(false)} style={{
                    background: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
                    color: 'white', border: 'none', padding: '12px 28px',
                    borderRadius: '10px', cursor: 'pointer', fontSize: '15px', fontWeight: '600'
                  }}>Nueva Visita</button>
                </div>
              ) : (
                <>
                  <h3 style={{ fontSize: '20px', fontWeight: '700', color: text, margin: '0 0 6px' }}>
                    Registra tu visita
                  </h3>
                  <p style={{ color: textMuted, fontSize: '13px', margin: '0 0 24px' }}>
                    Completa los siguientes campos para generar tu pase de acceso.
                  </p>
                  <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '16px' }}>
                      <label style={{ display: 'block', fontWeight: '600', fontSize: '13px', color: text, marginBottom: '6px' }}>
                        Código de Estudiante
                      </label>
                      <input name="codigo" value={form.codigo} onChange={handleChange}
                        placeholder="Ej. 20231045" style={inputStyle} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '16px' }}>
                      {[['nombre', 'Nombre', 'María'], ['apellidos', 'Apellidos', 'López García']].map(([name, label, ph]) => (
                        <div key={name}>
                          <label style={{ display: 'block', fontWeight: '600', fontSize: '13px', color: text, marginBottom: '6px' }}>
                            {label}
                          </label>
                          <input name={name} value={form[name]} onChange={handleChange}
                            placeholder={ph} style={inputStyle} />
                        </div>
                      ))}
                    </div>
                    <div style={{ marginBottom: '20px' }}>
                      <label style={{ display: 'block', fontWeight: '600', fontSize: '13px', color: text, marginBottom: '6px' }}>
                        Motivo de Visita
                      </label>
                      <textarea name="motivo" value={form.motivo} onChange={handleChange}
                        placeholder="Describe brevemente el motivo de tu visita..." rows={4}
                        style={{ ...inputStyle, resize: 'none' }} />
                    </div>
                    <button type="submit" disabled={loading} style={{
                      width: '100%', padding: '13px',
                      background: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
                      color: 'white', border: 'none', borderRadius: '10px',
                      fontSize: '15px', fontWeight: '700', cursor: 'pointer',
                      boxShadow: '0 4px 14px rgba(79,70,229,0.35)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                    }}>
                      ✈️ {loading ? 'Registrando...' : 'Registrar Visita'}
                    </button>
                    <p style={{ textAlign: 'center', color: textMuted, fontSize: '12px', marginTop: '12px' }}>
                      ✳️ Tu información está protegida y será tratada con confidencialidad
                    </p>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

        {/* VISTA ADMIN */}
        {vista === 'admin' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* TARJETAS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
              {[
                { label: 'TOTAL DE VISITAS', value: total, hint: 'registradas', icon: '👥', grad: 'linear-gradient(135deg, #4f46e5, #06b6d4)', accent: '#4f46e5' },
                { label: 'PENDIENTES', value: pendientes, hint: 'por atender', icon: '🕐', grad: 'linear-gradient(135deg, #d97706, #f59e0b)', accent: '#d97706' },
                { label: 'COMPLETADAS', value: completadas, hint: 'atendidas', icon: '✅', grad: 'linear-gradient(135deg, #059669, #10b981)', accent: '#059669' },
                { label: 'TASA DE ATENCIÓN', value: `${tasa}%`, hint: 'del total registrado', icon: '📈', grad: 'linear-gradient(135deg, #059669, #10b981)', accent: '#059669' },
              ].map((card, i) => (
                <div key={i} style={{
                  ...cardStyle, position: 'relative', overflow: 'hidden',
                  transition: 'transform 0.2s, box-shadow 0.2s',
                }}>
                  <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
                    background: card.grad
                  }} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontSize: '10px', fontWeight: '700', color: textMuted, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                        {card.label}
                      </div>
                      <div style={{ fontSize: '34px', fontWeight: '800', color: text, margin: '8px 0 4px', lineHeight: 1 }}>
                        {card.value}
                      </div>
                      <div style={{ fontSize: '12px', color: textMuted }}>{card.hint}</div>
                    </div>
                    <div style={{
                      width: '46px', height: '46px', borderRadius: '14px',
                      background: card.grad, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: '20px',
                      boxShadow: `0 4px 12px ${card.accent}40`
                    }}>
                      {card.icon}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* GRÁFICOS */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>

              {/* DONA */}
              <div style={cardStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <div style={{
                    padding: '6px', borderRadius: '8px',
                    backgroundColor: d ? 'rgba(16,185,129,0.2)' : '#d1fae5',
                    fontSize: '14px'
                  }}>🕐</div>
                  <span style={{ fontWeight: '700', fontSize: '15px', color: text }}>Estado de Atenciones</span>
                </div>
                <p style={{ color: textMuted, fontSize: '12px', margin: '0 0 8px 0' }}>Distribución por estado</p>
                {pieData.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px 0', color: textMuted }}>Sin datos aún</div>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <defs>
                        <linearGradient id="pie-success" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" />
                          <stop offset="100%" stopColor="#10b981" stopOpacity={0.7} />
                        </linearGradient>
                        <linearGradient id="pie-warning" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#f59e0b" stopOpacity={0.7} />
                        </linearGradient>
                      </defs>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={95}
                        paddingAngle={3} dataKey="value" nameKey="name"
                        stroke={cardBg} strokeWidth={3}>
                        <Cell fill="url(#pie-success)" />
                        <Cell fill="url(#pie-warning)" />
                      </Pie>
                      <Tooltip contentStyle={{
                        backgroundColor: cardBg, border: `1px solid ${cardBorder}`,
                        borderRadius: '12px', fontSize: '12px', color: text
                      }} />
                      <Legend verticalAlign="bottom" iconType="circle"
                        wrapperStyle={{ fontSize: '12px', paddingTop: '8px', color: textMuted }} />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* BARRAS POR DÍA */}
              <div style={cardStyle}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                  <div style={{
                    padding: '6px', borderRadius: '8px',
                    backgroundColor: d ? 'rgba(79,70,229,0.2)' : '#e0e7ff',
                    fontSize: '14px'
                  }}>📅</div>
                  <span style={{ fontWeight: '700', fontSize: '15px', color: text }}>Visitas por Día de la Semana</span>
                </div>
                <p style={{ color: textMuted, fontSize: '12px', margin: '0 0 8px 0' }}>Volumen por día</p>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={diasData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <defs>
                      {BAR_COLORS.map((c, i) => (
                        <linearGradient key={i} id={`bar-${i}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={c} stopOpacity={0.95} />
                          <stop offset="100%" stopColor={c} stopOpacity={0.5} />
                        </linearGradient>
                      ))}
                      <linearGradient id="bar-default" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#4f46e5" stopOpacity={0.95} />
                        <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.7} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={cardBorder} vertical={false} />
                    <XAxis dataKey="name" stroke={textMuted} fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke={textMuted} fontSize={11} allowDecimals={false} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{
                      backgroundColor: cardBg, border: `1px solid ${cardBorder}`,
                      borderRadius: '12px', fontSize: '12px', color: text
                    }} />
                    <Bar dataKey="visitas" radius={[10, 10, 0, 0]} maxBarSize={56} fill="url(#bar-default)" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* TABLA */}
            <div style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontWeight: '700', fontSize: '18px', color: text }}>Visitas Registradas</span>
                    <span style={{
                      backgroundColor: d ? 'rgba(79,70,229,0.2)' : '#e0e7ff',
                      color: '#4f46e5', borderRadius: '20px',
                      padding: '2px 10px', fontSize: '12px', fontWeight: '700'
                    }}>{visitasFiltradas.length}</span>
                  </div>
                  <p style={{ color: textMuted, fontSize: '12px', margin: '2px 0 0' }}>Historial completo de visitas</p>
                </div>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontSize: '14px' }}>🔍</span>
                  <input value={busqueda} onChange={e => setBusqueda(e.target.value)}
                    placeholder="Buscar por código o nombre..."
                    style={{ ...inputStyle, width: '280px', paddingLeft: '36px' }} />
                </div>
              </div>

              <div style={{ overflowX: 'auto', borderRadius: '12px', border: `1px solid ${cardBorder}` }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ backgroundColor: d ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}>
                      {['Código', 'Visitante', 'Motivo', 'Fecha/Hora', 'Estado', 'Acción'].map(h => (
                        <th key={h} style={{
                          textAlign: 'left', padding: '13px 16px',
                          fontSize: '12px', fontWeight: '700', color: textMuted,
                          borderBottom: `1px solid ${cardBorder}`
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {visitasFiltradas.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ textAlign: 'center', padding: '48px', color: textMuted }}>
                          <div style={{ fontSize: '32px', marginBottom: '8px' }}>🔍</div>
                          Sin resultados
                        </td>
                      </tr>
                    ) : visitasFiltradas.map(v => {
                      const esCompletado = v.estado === 'Completado'
                      const esPendiente = v.estado === 'Pendiente'
                      return (
                        <tr key={v.id} style={{ borderBottom: `1px solid ${cardBorder}`, transition: 'background 0.15s' }}>
                          <td style={{ padding: '14px 16px', fontSize: '13px', color: textMuted, fontFamily: 'monospace' }}>
                            {v.codigo}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                              <div style={{
                                width: '38px', height: '38px', borderRadius: '50%',
                                background: 'linear-gradient(135deg, #4f46e5, #06b6d4)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'white', fontWeight: '700', fontSize: '13px', flexShrink: 0
                              }}>
                                {getIniciales(v.nombre, v.apellidos)}
                              </div>
                              <span style={{ fontWeight: '600', color: text, fontSize: '14px' }}>
                                {v.nombre} {v.apellidos}
                              </span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '13px', color: textMuted, maxWidth: '200px' }}>
                            <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {v.motivo}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '13px', color: textMuted, whiteSpace: 'nowrap' }}>
                            {new Date(v.created_at).toLocaleString('es-PE')}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: '5px',
                              padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600',
                              backgroundColor: esCompletado ? '#d1fae5' : esPendiente ? '#fef3c7' : '#e0e7ff',
                              color: esCompletado ? '#059669' : esPendiente ? '#d97706' : '#4f46e5',
                            }}>
                              <span style={{
                                width: '6px', height: '6px', borderRadius: '50%',
                                backgroundColor: esCompletado ? '#10b981' : esPendiente ? '#f59e0b' : '#4f46e5'
                              }} />
                              {v.estado}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <select value={v.estado} onChange={e => cambiarEstado(v.id, e.target.value)}
                              style={{
                                padding: '7px 10px', borderRadius: '8px',
                                border: `1px solid ${inputBorder}`, fontSize: '12px',
                                backgroundColor: inputBg, color: text, cursor: 'pointer'
                              }}>
                              <option>Pendiente</option>
                              <option>En Progreso</option>
                              <option>Completado</option>
                            </select>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer style={{ textAlign: 'center', padding: '24px', color: textMuted, fontSize: '12px', borderTop: `1px solid ${cardBorder}` }}>
        © {new Date().getFullYear()} Entidad Educativa · Todos los derechos reservados
      </footer>
    </div>
  )
}