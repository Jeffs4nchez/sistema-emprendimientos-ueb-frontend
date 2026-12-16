// Portada del sitio público: fotos grandes de las parroquias y emprendimientos que cambian solas
// (como la portada de ueb.edu.ec), con el texto de bienvenida a la izquierda y accesos a la derecha.
// Las fotos salen de /galeria: SOLO las que se suben en Panel → Parroquias.
import { ArrowRight, Pause, Play } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { urlArchivo } from '../../api/axios'
import { SITIO } from '../../config/sitio'
import { contar } from '../../movimiento'

const SEGUNDOS = 6
const MAXIMO = 20 // fotos en la portada (más serían demasiados puntos)

const ACCESOS = [
  { titulo: 'Geoportal', texto: 'Explorar el mapa', a: '/geoportal' },
  { titulo: 'Productos', texto: 'Ver lo que producen', a: '#productos' },
  { titulo: 'Anuncios', texto: 'Novedades de los emprendimientos', a: '#anuncios' },
  { titulo: 'Conócenos', texto: 'El proyecto de investigación', a: '#conocenos' },
]

/** Solo las fotos que el administrador sube en Panel → Parroquias (las de los emprendimientos no van en la portada). */
function armarFotos({ parroquias = [] }) {
  return parroquias.map((f) => ({
    clave: `p${f.id_imagen}`, ruta: f.ruta, titulo: f.descripcion || f.parroquia?.nombre, lugar: f.parroquia?.nombre,
  })).slice(0, MAXIMO)
}

/** Número que cuenta desde 0 la primera vez que tiene valor. */
function Cifra({ valor }) {
  const ref = useRef(null)
  const hecho = useRef(false)
  useEffect(() => {
    if (!valor || hecho.current) return
    hecho.current = true
    contar(ref.current, valor, 1600)
  }, [valor])
  return <span ref={ref}>0</span>
}

function Acceso({ a, className, children }) {
  return a.startsWith('#')
    ? <a href={a} className={className}>{children}</a>
    : <Link to={a} className={className}>{children}</Link>
}

export default function PortadaCarrusel({ galeria, cifras }) {
  const fotos = useMemo(() => armarFotos(galeria ?? {}), [galeria])
  const [actual, setActual] = useState(0)
  const [pausado, setPausado] = useState(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
  const total = fotos.length
  const i = total ? actual % total : 0

  useEffect(() => {
    if (total < 2 || pausado) return undefined
    const t = setTimeout(() => setActual((n) => (n + 1) % total), SEGUNDOS * 1000)
    return () => clearTimeout(t)
  }, [actual, total, pausado])

  // Solo se descargan la foto que se ve y la siguiente (antes bajaban las 12 de golpe y la primera hacía fila).
  const [hasta, setHasta] = useState(1)
  if (i + 1 > hasta) setHasta(i + 1)

  const vista = fotos[i]

  return (
    <section id="inicio" aria-roledescription="carrusel" aria-label="Fotos de las parroquias"
      className="relative isolate scroll-mt-20 overflow-hidden bg-slate-800 text-white">
      {/* Fotos (se funden una sobre otra) */}
      {fotos.map((f, n) => n <= hasta && (
        <img key={f.clave} src={urlArchivo(f.ruta)} alt="" aria-hidden="true"
          fetchPriority={n === 0 ? 'high' : 'low'} decoding="async"
          className={`absolute inset-0 -z-20 h-full w-full object-cover transition-opacity duration-[1400ms] ease-out ${n === i ? 'portada-activa opacity-100' : 'opacity-0'}`} />
      ))}
      {/* Sombra para que el texto se lea sobre cualquier foto */}
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(28,24,20,.82)_0%,rgba(28,24,20,.6)_40%,rgba(28,24,20,.15)_65%,rgba(28,24,20,.55)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-48 bg-gradient-to-t from-black/50 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-slate-950/30 lg:hidden" />

      <div className="mx-auto grid min-h-[38rem] max-w-7xl grid-cols-1 items-center gap-12 px-4 pt-20 pb-28 sm:min-h-[46rem] lg:grid-cols-[1fr_20rem]">
        <div>
          <p className="entrar text-base font-medium text-maiz-100" style={{ '--i': 1 }}>
            {SITIO.bienvenida.etiqueta}
          </p>
          <h1 style={{ '--i': 2 }} className="entrar mt-6 max-w-3xl font-serif text-5xl leading-[1.02] font-bold [text-shadow:0_2px_18px_rgba(0,0,0,.35)] sm:text-6xl lg:text-7xl">
            {SITIO.bienvenida.titulo}
          </h1>
          <p className="entrar mt-6 max-w-2xl text-lg leading-relaxed text-slate-100" style={{ '--i': 3 }}>{SITIO.bienvenida.texto}</p>
          <div className="entrar mt-10 flex flex-wrap gap-4" style={{ '--i': 4 }}>
            <Link to="/geoportal"
              className="flex items-center gap-2 rounded bg-white px-6 py-3.5 font-semibold text-ueb-900 transition hover:bg-slate-100">
              {SITIO.bienvenida.boton} <ArrowRight className="size-5" />
            </Link>
            <a href="#productos" className="rounded border border-white/70 px-6 py-3.5 font-semibold text-white transition hover:bg-white/15">
              Ver productos
            </a>
          </div>
          {cifras?.length > 0 && (
            <dl style={{ '--i': 5 }} className="entrar mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/25 pt-6">
              {cifras.map(({ valor, texto }) => (
                <div key={texto} className="flex items-baseline gap-2">
                  <dt className="order-2 text-[15px] text-slate-200">{texto}</dt>
                  <dd className="font-serif text-3xl font-semibold tabular-nums"><Cifra valor={valor} /></dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Accesos a la derecha, como en ueb.edu.ec */}
        <nav aria-label="Accesos rápidos" className="hidden lg:block">
          <ul>
            {ACCESOS.map((x, n) => (
              <li key={x.titulo} className="entrar border-b border-white/35" style={{ '--i': 3 + n }}>
                <Acceso a={x.a} className="group block py-4">
                  <span className="block font-serif text-2xl font-semibold transition-transform duration-300 [text-shadow:0_1px_10px_rgba(0,0,0,.4)] group-hover:translate-x-1.5">{x.titulo}</span>
                  <span className="mt-1 flex items-center justify-between text-[15px] text-slate-100">
                    {x.texto} <ArrowRight className="size-4 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100" />
                  </span>
                </Acceso>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Pie del carrusel: de qué es la foto + puntos */}
      {total > 0 && (
        <div className="absolute inset-x-0 bottom-6 mx-auto flex max-w-7xl items-center justify-between gap-4 px-4">
          <p className="truncate text-sm text-slate-200" aria-live="polite">
            {vista?.titulo}{vista?.lugar && vista.lugar !== vista.titulo ? ` · ${vista.lugar}` : ''}
          </p>
          {total > 1 && (
            <div className="flex shrink-0 items-center gap-1">
              <span className="text-sm text-slate-200 tabular-nums sm:hidden">{i + 1} / {total}</span>
              {fotos.map((f, n) => (
                <button key={f.clave} type="button" onClick={() => setActual(n)}
                  aria-label={`Ver foto ${n + 1} de ${total}`} aria-current={n === i}
                  className="hidden size-8 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white sm:flex">
                  <span className={`block rounded-full transition-all ${n === i ? 'size-3 bg-white' : 'size-2 bg-white/55 hover:bg-white/80'}`} />
                </button>
              ))}
              <button type="button" onClick={() => setPausado(!pausado)} aria-label={pausado ? 'Reanudar fotos' : 'Pausar fotos'}
                className="ml-1 rounded-full bg-black/35 p-1.5 text-white hover:bg-black/55">
                {pausado ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
