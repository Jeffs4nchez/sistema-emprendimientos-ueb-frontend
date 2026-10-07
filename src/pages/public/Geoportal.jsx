import { ChevronDown, Home, ImageOff, Menu, Search, UserRound } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api, { urlArchivo } from '../../api/axios'
import FichaEmprendimiento from '../../components/publico/FichaEmprendimiento'
import Logo from '../../components/publico/Logo'
import MapaGeoportal from '../../components/publico/MapaGeoportal'
import useCatalogo from '../../hooks/useCatalogo'

const SIN_FILTROS = { id_canton: '', id_parroquia: '', division: '', forma: '', tipo_produccion: '', canal: '' }
const TIPOS_PRODUCCION = ['Artesanal', 'Semi-industrial', 'Industrial']
const FORMAS = ['Familiar', 'Individual', 'Asociativo', 'Cooperativo', 'Microempresa', 'Pequeña empresa', 'Comunitario']
const CANALES = ['Venta directa', 'Tienda propia', 'Ferias', 'Intermediarios', 'Redes sociales / internet']

/** Grupo plegable del menú lateral, como en el geoportal de referencia. */
function Grupo({ titulo, abierto: inicial = true, children }) {
  const [abierto, setAbierto] = useState(inicial)
  return (
    <div className="border-b border-slate-300">
      <button onClick={() => setAbierto(!abierto)}
        className="flex w-full items-center justify-between px-4 py-3 text-left font-bold text-slate-900 hover:bg-slate-200">
        {titulo}
        <ChevronDown className={`size-5 transition ${abierto ? '' : '-rotate-90'}`} />
      </button>
      {abierto && <div className="pb-3">{children}</div>}
    </div>
  )
}

/** Opción de lista seleccionable con su conteo ("-Tiendas Ropa (3)"). */
function Opcion({ activo, total, onClick, children }) {
  return (
    <button onClick={onClick} disabled={!total && !activo}
      className={`flex w-full items-start justify-between gap-2 border-b border-slate-200 px-5 py-1.5 text-left text-[13px] transition
        ${activo ? 'bg-ueb-900 font-semibold text-white' : total ? 'text-slate-700 hover:bg-slate-200' : 'text-slate-400'}`}>
      <span>-{children}</span>
      <span className={`shrink-0 text-xs ${activo ? 'text-slate-300' : 'text-slate-400'}`}>{total}</span>
    </button>
  )
}

export default function Geoportal() {
  const [params, setParams] = useSearchParams()
  const [emprendimientos, setEmprendimientos] = useState(null)
  const { datos: cantones } = useCatalogo('/cantones')
  const { datos: parroquias } = useCatalogo('/parroquias')
  const { datos: actividades } = useCatalogo('/actividades')

  const [filtros, setFiltros] = useState(SIN_FILTROS)
  const [texto, setTexto] = useState('')
  const [menu, setMenu] = useState(false)          // menú lateral en móvil
  const [enfoque, setEnfoque] = useState(null)     // { id, n } para volar al punto
  const ficha = params.get('e')                    // emprendimiento con la ficha abierta

  useEffect(() => {
    api.get('/emprendimientos').then(({ data }) => setEmprendimientos(data)).catch(() => setEmprendimientos([]))
  }, [])

  // Si se llega con ?e=ID (desde un anuncio), centrar ese punto.
  useEffect(() => {
    if (ficha && emprendimientos) setEnfoque({ id: Number(ficha), n: Date.now() })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [emprendimientos])

  // División CIIU de cada actividad (las clases y grupos suben hasta su división).
  const divisionDe = useMemo(() => {
    const porId = Object.fromEntries(actividades.map((a) => [a.id_actividad, a]))
    return (id) => {
      let a = porId[id]
      while (a && a.nivel !== 'division') a = porId[a.id_padre]
      return a?.id_actividad ?? null
    }
  }, [actividades])
  const divisiones = actividades.filter((a) => a.nivel === 'division').sort((a, b) => a.codigo_ciiu.localeCompare(b.codigo_ciiu))

  const cambiar = (campo, valor) => setFiltros((f) => ({
    ...f, [campo]: f[campo] === valor ? '' : valor,
    ...(campo === 'id_canton' && { id_parroquia: '' }),   // la parroquia depende del cantón
  }))
  const hayFiltros = texto || Object.values(filtros).some(Boolean)

  // Filtro por texto y ubicación: base para los conteos de cada opción del menú.
  const enZona = useMemo(() => {
    const t = texto.trim().toLowerCase()
    return (emprendimientos ?? []).filter((e) =>
      (!filtros.id_canton || String(e.parroquia?.id_canton) === filtros.id_canton)
      && (!filtros.id_parroquia || String(e.id_parroquia) === filtros.id_parroquia)
      && (!t || e.nombre_emprendimiento.toLowerCase().includes(t)
        || e.productos?.some((p) => p.nombre.toLowerCase().includes(t))))
  }, [emprendimientos, filtros.id_canton, filtros.id_parroquia, texto])

  const visibles = useMemo(() => enZona.filter((e) =>
    (!filtros.division || String(divisionDe(e.id_actividad)) === filtros.division)
    && (!filtros.forma || e.forma_organizacion === filtros.forma)
    && (!filtros.tipo_produccion || e.tipo_produccion === filtros.tipo_produccion)
    && (!filtros.canal || e.canal_comercializacion === filtros.canal)), [enZona, filtros, divisionDe])

  const contar = (fn) => enZona.filter(fn).length
  const parroquiasDelCanton = parroquias.filter((p) => String(p.id_canton) === filtros.id_canton)

  const abrirFicha = (id) => setParams(id ? { e: String(id) } : {}, { replace: true })
  const irA = (e) => {
    setMenu(false)
    if (e.ubicaciones?.length) setEnfoque({ id: e.id_emprendimiento, n: Date.now() })
    else abrirFicha(e.id_emprendimiento)
  }

  return (
    <div className="flex h-full flex-col">
      {/* ── Barra superior ──────────────────────────────────────────── */}
      <header className="z-20 flex h-16 shrink-0 items-center gap-3 border-b-2 border-ueb-rojo bg-ueb-900 px-4 text-white">
        <button className="lg:hidden" onClick={() => setMenu(!menu)} aria-label="Menú"><Menu className="size-6" /></button>
        <Link to="/"><Logo tono="claro" /></Link>
        <div className="relative ml-auto w-full max-w-xs">
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar emprendimiento o producto"
            className="w-full rounded-full bg-white/10 py-2 pr-9 pl-4 text-sm text-white placeholder-slate-400 outline-none ring-1 ring-white/20 focus:bg-white/15 focus:ring-white/60" />
          <Search className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-white" />
        </div>
        <Link to="/" title="Inicio" className="hidden text-slate-300 hover:text-white sm:block"><Home className="size-6" /></Link>
        <Link to="/admin/login" title="Administración" className="hidden text-slate-300 hover:text-white sm:block">
          <UserRound className="size-6" />
        </Link>
      </header>

      <div className="relative flex min-h-0 flex-1">
        {/* ── Menú lateral de navegación ─────────────────────────────── */}
        <aside className={`absolute inset-y-0 left-0 z-[1100] flex w-72 flex-col bg-slate-100 shadow-xl transition-transform
          lg:static lg:translate-x-0 lg:shadow-none ${menu ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="flex items-center justify-between bg-ueb-900 px-4 py-3 text-white">
            <h2 className="font-serif text-2xl font-semibold">Navegación</h2>
            {hayFiltros && (
              <button onClick={() => { setFiltros(SIN_FILTROS); setTexto('') }}
                className="rounded bg-white/20 px-2 py-0.5 text-xs hover:bg-white/30">Limpiar</button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            <Grupo titulo="Ubicación">
              <div className="space-y-2 px-4">
                <select value={filtros.id_canton} onChange={(e) => setFiltros({ ...filtros, id_canton: e.target.value, id_parroquia: '' })}
                  className="campo">
                  <option value="">Todos los cantones</option>
                  {cantones.map((c) => <option key={c.id_canton} value={c.id_canton}>{c.nombre}</option>)}
                </select>
                <select value={filtros.id_parroquia} onChange={(e) => setFiltros({ ...filtros, id_parroquia: e.target.value })}
                  disabled={!filtros.id_canton} className="campo">
                  <option value="">{filtros.id_canton ? 'Todas las parroquias' : 'Elija primero un cantón'}</option>
                  {parroquiasDelCanton.map((p) => <option key={p.id_parroquia} value={p.id_parroquia}>{p.nombre} ({p.tipo})</option>)}
                </select>
              </div>
            </Grupo>

            <Grupo titulo="Tipo de negocio">
              <p className="px-4 pb-1 text-sm font-medium text-slate-600">Industrias Manufactureras</p>
              {divisiones.map((d) => (
                <Opcion key={d.id_actividad} activo={filtros.division === String(d.id_actividad)}
                  total={contar((e) => divisionDe(e.id_actividad) === d.id_actividad)}
                  onClick={() => cambiar('division', String(d.id_actividad))}>
                  {d.nombre}
                </Opcion>
              ))}
            </Grupo>

            <Grupo titulo="Forma de organización" abierto={false}>
              {FORMAS.map((f) => (
                <Opcion key={f} activo={filtros.forma === f} total={contar((e) => e.forma_organizacion === f)}
                  onClick={() => cambiar('forma', f)}>{f}</Opcion>
              ))}
            </Grupo>

            <Grupo titulo="Tipo de producción" abierto={false}>
              {TIPOS_PRODUCCION.map((t) => (
                <Opcion key={t} activo={filtros.tipo_produccion === t} total={contar((e) => e.tipo_produccion === t)}
                  onClick={() => cambiar('tipo_produccion', t)}>{t}</Opcion>
              ))}
            </Grupo>

            <Grupo titulo="Canal de comercialización" abierto={false}>
              {CANALES.map((c) => (
                <Opcion key={c} activo={filtros.canal === c} total={contar((e) => e.canal_comercializacion === c)}
                  onClick={() => cambiar('canal', c)}>{c}</Opcion>
              ))}
            </Grupo>

            <Grupo titulo={`Mapa Empresas (${visibles.length})`}>
              {emprendimientos === null ? <p className="px-4 text-sm text-slate-500">Cargando…</p>
                : visibles.length === 0 ? <p className="px-4 text-sm text-slate-500">Ningún emprendimiento coincide con los filtros.</p>
                : visibles.map((e) => (
                  <button key={e.id_emprendimiento} onClick={() => irA(e)}
                    className="flex w-full items-center gap-2 border-b border-slate-200 px-4 py-2 text-left hover:bg-slate-200">
                    {e.imagenes?.[0]
                      ? <img src={urlArchivo(e.imagenes[0].ruta)} alt="" className="size-9 shrink-0 rounded object-cover" />
                      : <span className="flex size-9 shrink-0 items-center justify-center rounded bg-slate-200"><ImageOff className="size-4 text-slate-400" /></span>}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-slate-800">{e.nombre_emprendimiento}</span>
                      <span className="block truncate text-xs text-slate-500">{e.parroquia?.nombre} · {e.parroquia?.canton?.nombre}</span>
                    </span>
                  </button>
                ))}
            </Grupo>
          </div>
        </aside>
        {menu && <div className="absolute inset-0 z-[1050] bg-black/40 lg:hidden" onClick={() => setMenu(false)} />}

        {/* ── Mapa ───────────────────────────────────────────────────── */}
        <main className="relative min-w-0 flex-1">
          <MapaGeoportal emprendimientos={visibles} enfoque={enfoque} onVerFicha={abrirFicha} />
          {ficha && (
            <FichaEmprendimiento id={ficha} onCerrar={() => abrirFicha(null)} />
          )}
          {hayFiltros && (
            <div className="pointer-events-none absolute bottom-6 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-black/75 px-4 py-1.5 text-xs text-white">
              {visibles.length} de {emprendimientos?.length ?? 0} emprendimientos
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
