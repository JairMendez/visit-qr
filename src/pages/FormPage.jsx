import { useState } from 'react'
import { supabase } from '../supabase'

function FormPage() {
  const [form, setForm] = useState({
    codigo: '',
    nombre: '',
    apellidos: '',
    motivo: ''
  })
  const [loading, setLoading] = useState(false)
  const [exito, setExito] = useState(false)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async () => {
    if (!form.codigo || !form.nombre || !form.apellidos || !form.motivo) {
      alert('Por favor completa todos los campos')
      return
    }
    setLoading(true)
    const { error } = await supabase.from('visitas').insert([{
      codigo: form.codigo,
      nombre: form.nombre,
      apellidos: form.apellidos,
      motivo: form.motivo,
      estado: 'Pendiente'
    }])
    setLoading(false)
    if (error) {
      alert('Error al registrar, intenta de nuevo')
    } else {
      setExito(true)
      setForm({ codigo: '', nombre: '', apellidos: '', motivo: '' })
    }
  }

  if (exito) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', backgroundColor: '#f8f9ff'
      }}>
        <div style={{
          background: 'white', borderRadius: '16px', padding: '40px',
          textAlign: 'center', boxShadow: '0 2px 20px rgba(0,0,0,0.08)'
        }}>
          <div style={{ fontSize: '60px' }}>✅</div>
          <h2 style={{ color: '#4f46e5', marginTop: '16px' }}>¡Visita Registrada!</h2>
          <p style={{ color: '#6b7280' }}>Tu visita fue registrada exitosamente</p>
          <button onClick={() => setExito(false)} style={{
            marginTop: '20px', backgroundColor: '#4f46e5', color: 'white',
            border: 'none', padding: '12px 24px', borderRadius: '8px',
            cursor: 'pointer', fontSize: '16px'
          }}>
            Nueva Visita
          </button>
        </div>
      </div>
    )
  }

  return (
    <div style={{
      minHeight: '100vh', backgroundColor: '#f8f9ff',
      display: 'flex', justifyContent: 'center', padding: '40px 20px'
    }}>
      <div style={{
        background: 'white', borderRadius: '16px', padding: '40px',
        boxShadow: '0 2px 20px rgba(0,0,0,0.08)', width: '100%', maxWidth: '400px',
        height: 'fit-content'
      }}>
        <h1 style={{ color: '#4f46e5', marginBottom: '24px', fontSize: '22px' }}>
          📋 Registrar Visita
        </h1>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '14px' }}>
            Código de Estudiante
          </label>
          <input
            name="codigo" value={form.codigo} onChange={handleChange}
            placeholder="Ej: 2024001"
            style={{
              width: '100%', padding: '12px', borderRadius: '8px',
              border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '14px' }}>
            Nombre
          </label>
          <input
            name="nombre" value={form.nombre} onChange={handleChange}
            placeholder="Nombre"
            style={{
              width: '100%', padding: '12px', borderRadius: '8px',
              border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '14px' }}>
            Apellidos
          </label>
          <input
            name="apellidos" value={form.apellidos} onChange={handleChange}
            placeholder="Apellidos"
            style={{
              width: '100%', padding: '12px', borderRadius: '8px',
              border: '1px solid #d1d5db', fontSize: '14px', boxSizing: 'border-box'
            }}
          />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontWeight: '600', marginBottom: '6px', fontSize: '14px' }}>
            Motivo de Visita
          </label>
          <textarea
            name="motivo" value={form.motivo} onChange={handleChange}
            placeholder="Describe el motivo de tu visita"
            rows={4}
            style={{
              width: '100%', padding: '12px', borderRadius: '8px',
              border: '1px solid #d1d5db', fontSize: '14px',
              boxSizing: 'border-box', resize: 'none'
            }}
          />
        </div>

        <button onClick={handleSubmit} disabled={loading} style={{
          width: '100%', padding: '14px', backgroundColor: '#4f46e5',
          color: 'white', border: 'none', borderRadius: '8px',
          fontSize: '16px', fontWeight: '600', cursor: 'pointer'
        }}>
          {loading ? 'Registrando...' : 'Registrar Visita'}
        </button>
      </div>
    </div>
  )
}

export default FormPage