import { FileSpreadsheet, FileText, HeartHandshake, Home, Store, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import api, { descargar as descargarArchivo, mensajeError } from '../../api/axios'
import { Boton, Cargando, Casilla, EncabezadoPagina, Selector, Tarjeta } from '../../components/ui'
import { useAvisos } from '../../context/Avisos'
import useCatalogo from '../../hooks/useCatalogo'

function Indicador({ icono: Icono, titulo, valor, detalle }) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="rounded-lg bg-marca-50 p-3 text-marca-700"><Icono className="size-6" /></div>
      <div>
        <p className="text-sm text-slate-500">{titulo}</p>
        <p className="text-2xl font-semibold text-slate-900">{valor}</p>
        {detalle && <p className="text-xs text-slate-500">{detalle}</p>}
      </div>
    </div>
  )
}

/** Lista de barras horizontales: filas [{etiqueta, total, porcentaje}]. */
function Barras({ filas }) {
  const max = Math.max(1, ...filas.map((f) => f.total))
  if (!filas.length) return <p className="text-sm text-slate-500">Sin datos.</p>
  return (
    <ul className="space-y-2">
      {filas.map((f) => (
        <li key={f.etiqueta} className="text-sm">
          <div className="mb-0.5 flex justify-between gap-2">
            <span>{f.etiqueta}</span>
            <span className="shrink-0 font-medium">{f.total} <span className="font-normal text-slate-500">({f.porcentaje}%)</span></span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-100">
            <div className="h-1.5 rounded-full bg-marca-600" style={{ width: `${(f.total / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

function ListaEmprendimientos({ datos }) {
  if (!datos.lista.length) return <p className="text-sm text-slate-500">No hay emprendimientos de este tipo.</p>
  return (
    <ul className="max-h-60 divide-y divide-slate-100 overflow-y-auto text-sm">
      {datos.lista.map((e, i) => (
        <li key={i} className="py-1.5">
          <span className="font-medium">{e.nombre}</span>
          <span className="block text-xs text-slate-500">{e.parroquia} · {e.canton}</span>
        </li>
      ))}
    </ul>
  )
}

function Seccion({ titulo, children }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-lg font-semibold text-marca-800">{titulo}</h2>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">{children}</div>
    </section>
  )
}

export default function Reportes() {
  const avisar = useAvisos()
  const { datos: cantones } = useCatalogo('/cantones')
  const [filtros, setFiltros] = useState({ id_canton: '', incluir_inactivos: false })
  const [d, setD] = useState(null)
  const [descargando, setDescargando] = useState(null)   // 'pdf' | 'excel' | null

  const params = { ...(filtros.id_canton && { id_canton: filtros.id_canton }), ...(filtros.incluir_inactivos && { incluir_inactivos: 1 }) }

  useEffect(() => {
    setD(null)
    api.get('/admin/reportes/indicadores', { params })
      .then(({ data }) => setD(data))
      .catch((e) => avisar(mensajeError(e), 'error'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtros, avisar])

  // La descarga pasa por axios para enviar el token de sesión.
  const descargar = async (formato) => {
    setDescargando(formato)
    try {
      await descargarArchivo(`/admin/reportes/indicadores/${formato}`, params, `indicadores.${formato === 'pdf' ? 'pdf' : 'xlsx'}`)
    } catch (e) {
      avisar(mensajeError(e), 'error')
    } finally {
      setDescargando(null)
    }
  }

  const parroquias = d?.territoriales.por_parroquia ?? []
  const trab = d?.economicos.trabajadores

  return (
    <>
      <EncabezadoPagina titulo="Reportes e indicadores"
        descripcion="Emprendimientos manufactureros de la provincia Bolívar."
        acciones={<>
          <Boton variante="secundario" icono={FileText} cargando={descargando === 'pdf'} onClick={() => descargar('pdf')}>PDF</Boton>
          <Boton variante="secundario" icono={FileSpreadsheet} cargando={descargando === 'excel'} onClick={() => descargar('excel')}>Excel</Boton>
        </>} />

      <Tarjeta className="mb-6">
        <div className="flex flex-wrap items-center gap-6">
          <div className="w-64">
            <Selector value={filtros.id_canton} vacio="Todos los cantones"
              onChange={(e) => setFiltros({ ...filtros, id_canton: e.target.value })}
              opciones={cantones.map((c) => ({ value: c.id_canton, label: c.nombre }))} />
          </div>
          <Casilla etiqueta="Incluir emprendimientos inactivos" checked={filtros.incluir_inactivos}
            onChange={(e) => setFiltros({ ...filtros, incluir_inactivos: e.target.checked })} />
        </div>
      </Tarjeta>

      {!d ? <Cargando /> : (
        <>
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Indicador icono={Store} titulo="Emprendimientos" valor={d.total} />
            <Indicador icono={Users} titulo="Trabajadores" valor={trab.total_trabajadores}
              detalle={`Promedio ${trab.promedio} por emprendimiento`} />
            <Indicador icono={Home} titulo="Familiares" valor={d.sociales.familiares.total}
              detalle={`${d.sociales.familiares.porcentaje}% del total`} />
            <Indicador icono={HeartHandshake} titulo="Comunitarios" valor={d.sociales.comunitarios.total}
              detalle={`${d.sociales.comunitarios.porcentaje}% del total`} />
          </div>

          <Seccion titulo="1. Indicadores territoriales">
            <Tarjeta titulo="Número de emprendimientos por parroquia">
              <div className="max-h-96 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-white text-left text-xs text-slate-500">
                    <tr><th className="py-1">Parroquia</th><th>Cantón</th><th>Tipo</th><th className="text-right">Empr.</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parroquias.map((p) => (
                      <tr key={`${p.canton}-${p.parroquia}`} className={p.total ? '' : 'text-slate-400'}>
                        <td className="py-1.5">{p.parroquia}</td><td>{p.canton}</td><td>{p.tipo}</td>
                        <td className="text-right font-medium">{p.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Tarjeta>
            <Tarjeta titulo="Distribución urbana / rural"><Barras filas={d.territoriales.urbano_rural} /></Tarjeta>
          </Seccion>

          <Seccion titulo="2. Indicadores económicos">
            <Tarjeta titulo="Emprendimientos por tipo de negocio (CIIU)">
              <Barras filas={d.economicos.por_ciiu.map((f) => ({ ...f, etiqueta: f.codigo === '—' ? f.etiqueta : `${f.codigo} · ${f.etiqueta}` }))} />
            </Tarjeta>
            <Tarjeta titulo="Emprendimientos por forma de organización"><Barras filas={d.economicos.por_forma_organizacion} /></Tarjeta>
            <Tarjeta titulo="Número de trabajadores">
              <p className="mb-3 text-sm text-slate-600">
                Total <b>{trab.total_trabajadores}</b> · promedio <b>{trab.promedio}</b> ({trab.con_dato} emprendimientos con dato)
              </p>
              <Barras filas={trab.rangos} />
            </Tarjeta>
            <Tarjeta titulo="Tipo de producción y canal de comercialización">
              <Barras filas={d.economicos.por_tipo_produccion} />
              <hr className="my-4 border-slate-100" />
              <Barras filas={d.economicos.por_canal} />
            </Tarjeta>
          </Seccion>

          <Seccion titulo="3. Indicadores sociales">
            <Tarjeta titulo="Distribución por género del propietario"><Barras filas={d.sociales.genero} /></Tarjeta>
            <div className="space-y-6">
              <Tarjeta titulo={`Emprendimientos familiares (${d.sociales.familiares.total})`}>
                <ListaEmprendimientos datos={d.sociales.familiares} />
              </Tarjeta>
              <Tarjeta titulo={`Emprendimientos comunitarios (${d.sociales.comunitarios.total})`}>
                <ListaEmprendimientos datos={d.sociales.comunitarios} />
              </Tarjeta>
            </div>
          </Seccion>
        </>
      )}
    </>
  )
}
