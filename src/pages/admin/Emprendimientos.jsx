import { FileSpreadsheet, MapPin, Pencil, Plus, Search, Store, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api, { mensajeError } from '../../api/axios'
import { Boton, Cargando, Confirmar, EncabezadoPagina, Entrada, Insignia, Selector, Vacio } from '../../components/ui'
import { useAvisos } from '../../context/Avisos'
import useCatalogo from '../../hooks/useCatalogo'

export default function Emprendimientos() {
  const avisar = useAvisos()
  const { datos: cantones } = useCatalogo('/cantones')
  const [filas, setFilas] = useState(null)
  const [filtro, setFiltro] = useState({ buscar: '', id_canton: '', estado: '' })
  const [eliminando, setEliminando] = useState(null)
  const [borrando, setBorrando] = useState(false)

  const cargar = useCallback(async (f) => {
    try {
      const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''))
      const { data } = await api.get('/admin/emprendimientos', { params })
      setFilas(data)
    } catch (e) {
      avisar(mensajeError(e), 'error')
      setFilas([])
    }
  }, [avisar])

  // Búsqueda con pequeña espera para no consultar en cada tecla
  useEffect(() => {
    const t = setTimeout(() => cargar(filtro), 300)
    return () => clearTimeout(t)
  }, [filtro, cargar])

  const eliminar = async () => {
    setBorrando(true)
    try {
      await api.delete(`/admin/emprendimientos/${eliminando.id_emprendimiento}`)
      avisar('Emprendimiento eliminado.')
      setEliminando(null)
      cargar(filtro)
    } catch (e) {
      avisar(mensajeError(e), 'error')
    } finally {
      setBorrando(false)
    }
  }

  return (
    <>
      <EncabezadoPagina titulo="Emprendimientos"
        descripcion="Registro de emprendimientos manufactureros de la provincia Bolívar."
        acciones={<>
          <Link to="/admin/emprendimientos/importar"><Boton variante="secundario" icono={FileSpreadsheet}>Importar desde Excel</Boton></Link>
          <Link to="/admin/emprendimientos/nuevo"><Boton icono={Plus}>Nuevo emprendimiento</Boton></Link>
        </>} />

      <div className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" />
            <Entrada placeholder="Buscar por nombre…" value={filtro.buscar} className="pl-9"
              onChange={(e) => setFiltro({ ...filtro, buscar: e.target.value })} />
          </div>
          <Selector value={filtro.id_canton} className="w-auto" vacio="Todos los cantones"
            opciones={cantones.map((c) => ({ value: c.id_canton, label: c.nombre }))}
            onChange={(e) => setFiltro({ ...filtro, id_canton: e.target.value })} />
          <Selector value={filtro.estado} className="w-auto" vacio="Activos e inactivos"
            opciones={[{ value: '1', label: 'Solo activos' }, { value: '0', label: 'Solo inactivos' }]}
            onChange={(e) => setFiltro({ ...filtro, estado: e.target.value })} />
          {filas && <span className="ml-auto text-sm text-slate-500">{filas.length} {filas.length === 1 ? 'registro' : 'registros'}</span>}
        </div>

        {!filas ? <Cargando /> : filas.length === 0 ? (
          <Vacio icono={Store} titulo="No hay emprendimientos"
            texto="Registre el primero con el botón «Nuevo emprendimiento».">
            <Link to="/admin/emprendimientos/nuevo"><Boton icono={Plus}>Nuevo emprendimiento</Boton></Link>
          </Vacio>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Emprendimiento</th>
                  <th className="px-4 py-3">Ubicación</th>
                  <th className="px-4 py-3">Tipo de negocio</th>
                  <th className="px-4 py-3">Organización</th>
                  <th className="px-4 py-3">Propietario</th>
                  <th className="px-4 py-3">Estado</th>
                  <th className="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filas.map((e) => (
                  <tr key={e.id_emprendimiento} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <Link to={`/admin/emprendimientos/${e.id_emprendimiento}`} className="font-medium text-marca-700 hover:underline">
                        {e.nombre_emprendimiento}
                      </Link>
                      {e.productos?.length > 0 && (
                        <p className="max-w-xs truncate text-xs text-slate-500">{e.productos.map((p) => p.nombre).join(', ')}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p>{e.parroquia?.nombre}</p>
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        {e.parroquia?.canton?.nombre}
                        {e.ubicaciones?.length > 0
                          ? <span className="inline-flex items-center gap-0.5 text-emerald-600"><MapPin className="size-3" />{e.ubicaciones.length}</span>
                          : <span className="text-amber-600">· sin punto</span>}
                      </p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs" title={e.actividad?.nombre}>{e.actividad?.codigo_ciiu ?? '—'}</td>
                    <td className="px-4 py-3">{e.forma_organizacion ?? '—'}</td>
                    <td className="px-4 py-3">{e.propietario ? `${e.propietario.nombres} ${e.propietario.apellidos}` : '—'}</td>
                    <td className="px-4 py-3">
                      {e.estado ? <Insignia color="verde">Activo</Insignia> : <Insignia>Inactivo</Insignia>}
                    </td>
                    <td className="px-4 py-2 text-right whitespace-nowrap">
                      <Link to={`/admin/emprendimientos/${e.id_emprendimiento}`} title="Editar"
                        className="inline-block rounded p-1.5 text-slate-500 hover:bg-marca-50 hover:text-marca-700"><Pencil className="size-4" /></Link>
                      <button onClick={() => setEliminando(e)} title="Eliminar"
                        className="rounded p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 className="size-4" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Confirmar abierto={eliminando !== null} cargando={borrando} onCerrar={() => setEliminando(null)} onConfirmar={eliminar}
        mensaje={<>Se eliminará <strong>{eliminando?.nombre_emprendimiento}</strong> junto con sus ubicaciones, imágenes y anuncios. Esta acción no se puede deshacer.</>} />
    </>
  )
}
