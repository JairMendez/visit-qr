function StatsCards({ visitas }) {
  const total = visitas.length
  const pendientes = visitas.filter(v => v.estado === 'Pendiente').length
  const completadas = visitas.filter(v => v.estado === 'Completado').length
  const tasa = total === 0 ? 0 : Math.round((completadas / total) * 100)

  const cards = [
    { label: 'Total Visitas', value: total, icon: '👥', color: '#4f46e5', border: '#e0e7ff' },
    { label: 'Pendientes', value: pendientes, icon: '🕐', color: '#d97706', border: '#fef3c7' },
    { label: 'Completadas', value: completadas, icon: '✅', color: '#16a34a', border: '#dcfce7' },
    { label: 'Tasa de Atención', value: `${tasa}%`, icon: '📈', color: '#16a34a', border: '#dcfce7' },
  ]

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
      marginBottom: '32px'
    }}>
      {cards.map((card, i) => (
        <div key={i} style={{
          background: 'white',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          border: `1px solid ${card.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '8px' }}>{card.label}</p>
            <p style={{ color: card.color, fontSize: '32px', fontWeight: '700', margin: 0 }}>{card.value}</p>
          </div>
          <span style={{ fontSize: '32px' }}>{card.icon}</span>
        </div>
      ))}
    </div>
  )
}

export default StatsCards