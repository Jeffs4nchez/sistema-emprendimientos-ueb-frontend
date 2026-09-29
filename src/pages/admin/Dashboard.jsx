import { useAuth } from '../../context/AuthContext'
import MapaVisor from '../../components/MapaVisor'

export default function Dashboard() {
  const { user, logout } = useAuth()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>

      {/* Barra superior */}
      <header style={{
        background: '#0f172a',
        color: '#fff',
        padding: '0 20px',
        height: 52,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
        borderBottom: '1px solid #1e293b'
      }}>
        <span style={{ fontWeight: 700, fontSize: 16, letterSpacing: 0.3 }}>
          Sistema Emprendimientos UEB
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: 13, color: '#94a3b8' }}>{user?.name}</span>
          <button
            onClick={logout}
            style={{
              background: '#ef4444',
              color: '#fff',
              border: 'none',
              borderRadius: 6,
              padding: '5px 14px',
              cursor: 'pointer',
              fontSize: 13
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </header>

      {/* Mapa principal */}
      <main style={{ flex: 1, overflow: 'hidden' }}>
        <MapaVisor />
      </main>

    </div>
  )
}
