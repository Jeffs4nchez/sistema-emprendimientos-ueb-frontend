import {
  Briefcase, ExternalLink, Factory, LayoutDashboard, LogOut, Map, MapPinned, Menu, Package, Store, Tags, Users, X,
} from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const MENU = [
  { a: '/admin', texto: 'Inicio', icono: LayoutDashboard, exacto: true },
  { a: '/admin/emprendimientos', texto: 'Emprendimientos', icono: Store },
  { a: '/admin/propietarios', texto: 'Propietarios', icono: Users },
  { a: '/admin/productos', texto: 'Productos', icono: Package },
  { seccion: 'Catálogos' },
  { a: '/admin/cantones', texto: 'Cantones', icono: Map },
  { a: '/admin/parroquias', texto: 'Parroquias', icono: MapPinned },
  { a: '/admin/actividades', texto: 'Actividades CIIU', icono: Factory },
  { a: '/admin/tipos-negocio', texto: 'Tipos de negocio', icono: Briefcase },
  { a: '/admin/categorias', texto: 'Categorías de producto', icono: Tags },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [abierto, setAbierto] = useState(false)

  const salir = async () => {
    await logout()
    navigate('/admin/login')
  }

  return (
    <div className="flex h-full">
      {/* Fondo oscuro del menú en móvil */}
      {abierto && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={() => setAbierto(false)} />}

      {/* ── Menú lateral ─────────────────────────────────────────────── */}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-marca-800 text-slate-300 transition-transform
        lg:static lg:translate-x-0 ${abierto ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between gap-2 border-b border-white/10 px-5">
          <div>
            <p className="text-sm font-bold tracking-wide text-white">Emprendimientos UEB</p>
            <p className="text-xs text-slate-400">Provincia Bolívar</p>
          </div>
          <button className="rounded p-1 hover:bg-white/10 lg:hidden" onClick={() => setAbierto(false)} aria-label="Cerrar menú">
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
          {MENU.map((item) => item.seccion ? (
            <p key={item.seccion} className="px-3 pt-5 pb-1 text-xs font-semibold tracking-wider text-slate-500 uppercase">
              {item.seccion}
            </p>
          ) : (
            <NavLink key={item.a} to={item.a} end={item.exacto} onClick={() => setAbierto(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition
                ${isActive ? 'bg-white/15 font-medium text-white' : 'hover:bg-white/5 hover:text-white'}`}>
              <item.icono className="size-4 shrink-0" />
              {item.texto}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-white/10 p-3">
          <a href="/" target="_blank" rel="noreferrer"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-white/5 hover:text-white">
            <ExternalLink className="size-4" /> Ver geoportal público
          </a>
          <div className="mt-2 flex items-center justify-between gap-2 rounded-md bg-white/5 px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">{user?.name}</p>
              <p className="truncate text-xs text-slate-400">{user?.email}</p>
            </div>
            <button onClick={salir} title="Cerrar sesión" aria-label="Cerrar sesión"
              className="rounded p-1.5 text-slate-400 hover:bg-red-500/20 hover:text-red-300">
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* ── Contenido ────────────────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 lg:hidden">
          <button onClick={() => setAbierto(true)} className="rounded p-1.5 hover:bg-slate-100" aria-label="Abrir menú">
            <Menu className="size-5" />
          </button>
          <span className="font-semibold text-marca-700">Emprendimientos UEB</span>
        </header>
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
