import { useState, useEffect } from 'react'
import { supabase } from '../supabase'
import StatsCards from '../components/StatsCards'
import Charts from '../components/Charts'
import VisitsTable from '../components/VisitsTable'

function AdminPage() {
  const [visitas, setVisitas] = useState([])

  const fetchVisitas = async () => {
    const { data } = await supabase
      .from('visitas')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setVisitas(data)
  }

  useEffect(() => {
    fetchVisitas()

    const channel = supabase
      .channel('visitas-channel')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'visitas'
      }, () => fetchVisitas())
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [])

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f8f9ff',
      padding: '40px 20px'
    }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        <h1 style={{ color: '#4f46e5', marginBottom: '32px', fontSize: '26px' }}>
          🏢 Panel de Empleado
        </h1>
        <StatsCards visitas={visitas} />
        <Charts visitas={visitas} />
        <VisitsTable visitas={visitas} onUpdate={fetchVisitas} />
      </div>
    </div>
  )
}

export default AdminPage