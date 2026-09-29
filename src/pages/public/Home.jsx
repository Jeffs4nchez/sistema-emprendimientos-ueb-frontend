import { LogIn, MapPin } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import MapaVisor from '../../components/MapaVisor'

// Geoportal público (versión inicial): mapa y lista. No requiere iniciar sesión.
export default function Home() {
  const [emprendimientos, setEmprendimientos] = useState([])

  useEffect(() => {
    api.get('/emprendimientos').then(({ data }) => setEmprendimientos(data)).catch(() => {})
  }, [])

  return (
    <div className="flex min-h-full flex-col">
      <header className="bg-marca-800 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div>
            <h1 className="text-lg font-semibold">Geoportal de Emprendimientos</h1>
            <p className="text-sm text-slate-300">Industrias manufactureras · Provincia Bolívar · UEB</p>
          </div>
          <Link to="/admin/login" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm text-slate-300 hover:bg-white/10 hover:text-white">
            <LogIn className="size-4" /> Administración
          </Link>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 gap-6 p-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MapaVisor emprendimientos={emprendimientos} className="h-[70vh]" />
        </div>
        <aside className="rounded-lg border border-slate-200 bg-white shadow-sm">
          <h2 className="border-b border-slate-200 px-4 py-3 font-semibold">{emprendimientos.length} emprendimientos</h2>
          {emprendimientos.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">No hay emprendimientos registrados aún.</p>
          ) : (
            <ul className="max-h-[65vh] divide-y divide-slate-100 overflow-y-auto">
              {emprendimientos.map((e) => (
                <li key={e.id_emprendimiento} className="px-4 py-3">
                  <p className="font-medium text-slate-800">{e.nombre_emprendimiento}</p>
                  <p className="flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="size-3" /> {e.parroquia?.nombre}, {e.parroquia?.canton?.nombre}
                  </p>
                  {e.productos?.length > 0 && <p className="mt-0.5 text-xs text-slate-600">{e.productos.map((p) => p.nombre).join(' · ')}</p>}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </main>
    </div>
  )
}
