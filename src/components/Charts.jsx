import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

function Charts({ visitas }) {
  const completadas = visitas.filter(v => v.estado === 'Completado').length
  const enProgreso = visitas.filter(v => v.estado === 'En Progreso').length
  const pendientes = visitas.filter(v => v.estado === 'Pendiente').length

  const estadoData = [
    { name: 'Completadas', value: completadas, color: '#16a34a' },
    { name: 'En Progreso', value: enProgreso, color: '#4f46e5' },
    { name: 'Pendientes', value: pendientes, color: '#d97706' },
  ]

  const motivoCount = {}
  visitas.forEach(v => {
    const motivo = v.motivo?.slice(0, 20) || 'Sin motivo'
    motivoCount[motivo] = (motivoCount[motivo] || 0) + 1
  })

  const motivoData = Object.entries(motivoCount).map(([name, value]) => ({
    name, value, color: '#4f46e5'
  }))

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '16px',
      marginBottom: '32px'
    }}>
      {/* Gráfico Estado */}
      <div style={{
        background: 'white', borderRadius: '12px',
        padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
      }}>
        <h3 style={{ color: '#374151', marginBottom: '20px', fontSize: '16px' }}>
          📊 Estado de Atenciones
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={estadoData} layout="vertical">
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 13 }} />
            <Tooltip />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {estadoData.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Gráfico Motivos */}
      <div style={{
        background: 'white', borderRadius: '12px',
        padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
      }}>
        <h3 style={{ color: '#374151', marginBottom: '20px', fontSize: '16px' }}>
          📋 Visitas por Motivo
        </h3>
        {motivoData.length === 0 ? (
          <p style={{ color: '#6b7280', textAlign: 'center', marginTop: '60px' }}>
            Sin datos aún
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={motivoData} layout="vertical">
              <XAxis type="number" hide />
              <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                {motivoData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}

export default Charts