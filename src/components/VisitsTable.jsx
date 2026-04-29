import { useState } from 'react'
import { supabase } from '../supabase'

function VisitsTable({ visitas, onUpdate }) {
  const [busqueda, setBusqueda] = useState('')

  const visitasFiltradas = busqueda
    ? visitas.filter(v => v.codigo.toLowerCase().includes(busqueda.toLowerCase()))
    : visitas

  const cambiarEstado = async (id, nuevoEstado) => {
    await supabase.from('visitas').update({ estado: nuevoEstado }).eq('id', id)
    onUpdate()
  }

  const getBadge = (estado) => {
    const estilos = {
      'Pendiente': { background: '#fef3c7', color: '#d97706' },
      'En Progreso': { background: '#e0e7ff', color: '#4f46e5' },
      'Completado': { background: '#dcfce7', color: '#16a34a' },
    }
    const estilo = estilos[estado] || estilos['Pendiente']
    return (
      <span style={{
        ...estilo,
        padding: '4px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '600'
      }}>
        {estado}
      </span>
    )
  }

  return (
    <div style={{
      background: 'white', borderRadius: '12px',
      padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
    }}>
      {/* Buscador */}
      <h3 style={{ color: '#4f46e5', marginBottom: '16px', fontSize: '18px' }}>
        👤 Buscar por Código
      </h3>
      <div style={{ display: 'flex', gap: '12px', marginBottom: '32px' }}>
        <input
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          placeholder="Código estudiante"
          style={{
            flex: 1, padding: '12px', borderRadius: '8px',
            border: '1px solid #d1d5db', fontSize: '14px'
          }}
        />
        <button style={{
          backgroundColor: '#4f46e5', color: 'white', border: 'none',
          padding: '12px 24px', borderRadius: '8px', fontSize: '14px',
          fontWeight: '600', cursor: 'pointer'
        }}>
          Buscar
        </button>
      </div>

      {/* Tabla */}
      <h3 style={{ color: '#374151', marginBottom: '16px', fontSize: '18px' }}>
        Visitas Registradas
      </h3>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #f3f4f6' }}>
              {['Código', 'Nombre Completo', 'Motivo', 'Fecha y Hora', 'Estado', 'Acción'].map(h => (
                <th key={h} style={{
                  textAlign: 'left', padding: '12px 16px',
                  fontSize: '13px', fontWeight: '700', color: '#374151'
                }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visitasFiltradas.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#6b7280' }}>
                  No se encontraron visitas
                </td>
              </tr>
            ) : (
              visitasFiltradas.map(v => (
                <tr key={v.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px', fontSize: '14px' }}>{v.codigo}</td>
                  <td style={{ padding: '14px 16px', fontSize: '14px' }}>{v.nombre} {v.apellidos}</td>
                  <td style={{ padding: '14px 16px', fontSize: '14px', color: '#6b7280' }}>{v.motivo}</td>
                  <td style={{ padding: '14px 16px', fontSize: '14px', color: '#6b7280' }}>
                    {new Date(v.created_at).toLocaleString('es-PE')}
                  </td>
                  <td style={{ padding: '14px 16px' }}>{getBadge(v.estado)}</td>
                  <td style={{ padding: '14px 16px' }}>
                    <select
                      value={v.estado}
                      onChange={e => cambiarEstado(v.id, e.target.value)}
                      style={{
                        padding: '6px 10px', borderRadius: '6px',
                        border: '1px solid #d1d5db', fontSize: '13px', cursor: 'pointer'
                      }}
                    >
                      <option>Pendiente</option>
                      <option>En Progreso</option>
                      <option>Completado</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default VisitsTable