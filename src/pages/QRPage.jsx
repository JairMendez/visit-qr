import { QRCodeSVG } from 'qrcode.react'

const QR_URL = `${window.location.origin}/formulario`

function QRPage() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f8f9ff',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '16px',
        padding: '40px',
        boxShadow: '0 2px 20px rgba(0,0,0,0.08)',
        textAlign: 'center',
        maxWidth: '400px',
        width: '100%'
      }}>
        <h1 style={{ color: '#4f46e5', marginBottom: '24px', fontSize: '24px' }}>
          📱 Código QR de Acceso
        </h1>

        <div style={{
          border: '2px solid #e0e7ff',
          borderRadius: '12px',
          padding: '20px',
          display: 'inline-block',
          marginBottom: '16px'
        }}>
          <QRCodeSVG value={QR_URL} size={200} />
        </div>

        <p style={{ color: '#6b7280', fontSize: '14px' }}>
          Escanea este código para acceder al formulario de registro
        </p>
      </div>
    </div>
  )
}

export default QRPage