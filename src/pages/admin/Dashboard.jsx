import { AlertCircle, MapPin, Package, Plus, Store, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { mensajeError } from '../../api/axios'
import MapaVisor from '../../components/MapaVisor'
import { Boton, Cargando, EncabezadoPagina, Tarjeta } from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { useAvisos } from '../../context/Avisos'

function Indicador({ icono: Icono, titulo, valor, detalle, color }) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`rounded-lg p-3 ${color}`}><Icono className="size-6" /></div>
      <div>
        <p className="text-sm text-slate-500">{titulo}</p>
        <p className="text-2xl font-semibold text-slate-900">{valor}</p>
        {detalle && <p className="text-xs text-slate-500">{detalle}</p>}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const avisar = useAvisos()
  const [datos, setDatos] = useState(null)

  useEffect(() => {
    Promise.all([
      api.get('/admin/emprendimientos'), api.get('/admin/propietarios'), api.get('/admin/productos'),
    ]).then(([e, p, pr]) => setDatos({ emprendimientos: e.data, propietarios: p.data, productos: pr.data }))
      .catch((e) => { avisar(mensajeError(e), 'error'); setDatos({ emprendimientos: [], propietarios: [], productos: [] }) })
  }, [avisar])

  const resumen = useMemo(() => {
    if (!datos) return null
    const emp = datos.emprendimientos
    const porParroquia = {}
    emp.forEach((e) => {
      const n = e.parroquia?.nombre ?? '—'
      porParroquia[n] = (porParroquia[n] ?? 0) + 1
    })
    const faltantes = (e) => [
      !e.ubicaciones?.length && 'ubicación',
      !e.id_actividad && 'CIIU',
      !e.id_tipo_negocio && 'tipo de negocio',
      !e.id_propietario && 'propietario',
      !e.productos?.length && 'productos',
    ].filter(Boolean)
    return {
      activos: emp.filter((e) => e.estado).length,
      ubicaciones: emp.reduce((s, e) => s + (e.ubicaciones?.length ?? 0), 0),
      sinUbicacion: emp.filter((e) => !e.ubicaciones?.length).length,
      porParroquia: Object.entries(porParroquia).sort((a, b) => b[1] - a[1]),
      incompletos: emp.map((e) => ({ e, falta: faltantes(e) })).filter((x) => x.falta.length),
    }
  }, [datos])

  if (!datos) return <Cargando />
  const maxParroquia = resumen.porParroquia[0]?.[1] ?? 1

  return (
    <>
      <EncabezadoPagina titulo={`Hola, ${user?.name}`} descripcion="Resumen del registro de emprendimientos."
        acciones={<Link to="/admin/emprendimientos/nuevo"><Boton icono={Plus}>Nuevo emprendimiento</Boton></Link>} />

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Indicador icono={Store} titulo="Emprendimientos" valor={datos.emprendimientos.length}
          detalle={`${resumen.activos} activos`} color="bg-marca-50 text-marca-700" />
        <Indicador icono={MapPin} titulo="Ubicaciones en el mapa" valor={resumen.ubicaciones}
          detalle={resumen.sinUbicacion ? `${resumen.sinUbicacion} emprendimiento(s) sin punto` : 'Todos ubicados'} color="bg-emerald-50 text-emerald-700" />
        <Indicador icono={Users} titulo="Propietarios" valor={datos.propietarios.length} color="bg-amber-50 text-amber-700" />
        <Indicador icono={Package} titulo="Productos en catálogo" valor={datos.productos.length} color="bg-violet-50 text-violet-700" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Tarjeta titulo="Mapa de emprendimientos" className="xl:col-span-2">
          <MapaVisor emprendimientos={datos.emprendimientos} enlaceAdmin className="h-[460px]" />
        </Tarjeta>

        <div className="space-y-6">
          <Tarjeta titulo="Por parroquia">
            {resumen.porParroquia.length === 0 ? <p className="text-sm text-slate-500">Sin datos todavía.</p> : (
              <ul className="space-y-2">
                {resumen.porParroquia.map(([nombre, n]) => (
                  <li key={nombre} className="text-sm">
                    <div className="mb-0.5 flex justify-between"><span>{nombre}</span><span className="font-medium">{n}</span></div>
                    <div className="h-1.5 rounded-full bg-slate-100">
                      <div className="h-1.5 rounded-full bg-marca-600" style={{ width: `${(n / maxParroquia) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>

          <Tarjeta titulo={`Datos por completar (${resumen.incompletos.length})`}>
            {resumen.incompletos.length === 0 ? (
              <p className="text-sm text-slate-500">{datos.emprendimientos.length ? '¡Todo completo!' : 'Sin emprendimientos registrados.'}</p>
            ) : (
              <ul className="max-h-72 space-y-2 overflow-y-auto">
                {resumen.incompletos.map(({ e, falta }) => (
                  <li key={e.id_emprendimiento}>
                    <Link to={`/admin/emprendimientos/${e.id_emprendimiento}`}
                      className="flex items-start gap-2 rounded-md p-2 text-sm hover:bg-slate-50">
                      <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-500" />
                      <span>
                        <span className="font-medium text-marca-700">{e.nombre_emprendimiento}</span>
                        <span className="block text-xs text-slate-500">Falta: {falta.join(', ')}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Tarjeta>
        </div>
      </div>
    </>
  )
}
