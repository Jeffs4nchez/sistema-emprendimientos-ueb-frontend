import { X } from 'lucide-react'
import { useEffect, useState } from 'react'
import api, { mensajeError } from '../../api/axios'
import Carrusel from './Carrusel'
import { camposPunto } from './camposPunto'
import TarjetaAnuncio from './TarjetaAnuncio'

/** Panel lateral sobre el mapa con todos los datos públicos y los anuncios. */
export default function FichaEmprendimiento({ id, onCerrar }) {
  const [estado, setEstado] = useState({ id: null, e: null, error: null })

  useEffect(() => {
    let vigente = true
    api.get(`/emprendimientos/${id}`)
      .then(({ data }) => vigente && setEstado({ id, e: data, error: null }))
      .catch((err) => vigente && setEstado({ id, e: null,
        error: err.response?.status === 404 ? 'Este emprendimiento no está disponible.' : mensajeError(err) }))
    return () => { vigente = false }
  }, [id])

  const { e, error } = estado.id === id ? estado : { e: null, error: null }
  const actividad = e?.actividad

  return (
    <aside className="absolute inset-y-0 right-0 z-[1000] flex w-full flex-col bg-white shadow-2xl sm:w-[420px]">
      <header className="flex items-center justify-between gap-2 bg-ueb-900 px-4 py-3 text-white">
        <h2 className="truncate font-bold">{e?.nombre_emprendimiento ?? 'Emprendimiento'}</h2>
        <button onClick={onCerrar} className="rounded p-1 hover:bg-white/20" aria-label="Cerrar ficha"><X className="size-5" /></button>
      </header>

      <div className="flex-1 overflow-y-auto">
        {error ? <p className="p-5 text-sm text-red-600">{error}</p>
          : !e ? <p className="p-5 text-sm text-slate-500">Cargando…</p> : (
            <>
              <Carrusel imagenes={e.imagenes} alto={e.imagenes?.length ? 'h-60' : 'h-32'} miniaturas className="px-3 pt-3" />

              <div className="space-y-4 p-5">
                {e.descripcion && <p className="text-sm whitespace-pre-line text-slate-700">{e.descripcion}</p>}

                <dl className="divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
                  {[...camposPunto(e, e.ubicaciones?.[0]),
                    ['Tipo de negocio (CIIU)', actividad && `${actividad.codigo_ciiu} · ${actividad.nombre}`],
                    ['Trabajadores', e.num_trabajadores],
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-5 gap-2 px-3 py-2">
                      <dt className="col-span-2 font-semibold text-slate-600">{k}</dt>
                      <dd className={`col-span-3 ${v || v === 0 ? 'text-slate-800' : 'text-slate-400 italic'}`}>
                        {v || v === 0 ? v : 'No registrado'}
                      </dd>
                    </div>
                  ))}
                </dl>

                <section>
                  <h3 className="mb-3 font-bold text-slate-900">Anuncios ({e.anuncios?.length ?? 0})</h3>
                  {e.anuncios?.length
                    ? <div className="space-y-4">{e.anuncios.map((a) => <TarjetaAnuncio key={a.id_anuncio} anuncio={a} />)}</div>
                    : <p className="text-sm text-slate-500">Este emprendimiento aún no ha publicado anuncios.</p>}
                </section>
              </div>
            </>
          )}
      </div>
    </aside>
  )
}
