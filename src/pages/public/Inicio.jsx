import {
  ArrowRight, BookOpen, Check, ChevronUp, Factory, Map, MapPin, Megaphone, Menu, Microscope, UserRound, Users, X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import CollageParroquias from '../../components/publico/CollageParroquias'
import Logo from '../../components/publico/Logo'
import TarjetaAnuncio from '../../components/publico/TarjetaAnuncio'
import { SITIO } from '../../config/sitio'

const ENLACES = [
  { texto: 'Inicio', a: '#inicio' },
  { texto: 'Plataforma', a: '#plataforma' },
  { texto: 'Parroquias', a: '#parroquias' },
  { texto: 'Anuncios', a: '#anuncios' },
  { texto: 'Conócenos', a: '#conocenos' },
]

const ACCESOS = [
  { texto: 'Geoportal', a: '/geoportal', icono: Map },
  { texto: 'Anuncios', a: '#anuncios', icono: Megaphone },
  { texto: 'Investigación', a: '#plataforma', icono: Microscope },
  { texto: 'Metodología', a: '#plataforma', icono: BookOpen },
  { texto: 'Conócenos', a: '#conocenos', icono: Users },
]

/** Enlace que sirve tanto para anclas de esta página (#…) como para rutas. */
function Enlace({ a, className, children, onClick }) {
  return a.startsWith('#')
    ? <a href={a} className={className} onClick={onClick}>{children}</a>
    : <Link to={a} className={className} onClick={onClick}>{children}</Link>
}

function Titulo({ children, claro = false, className = '' }) {
  return (
    <h2 className={`font-serif text-4xl font-semibold tracking-tight sm:text-5xl ${claro ? 'text-white' : 'text-slate-900'} ${className}`}>
      {children}
    </h2>
  )
}

function Cabecera() {
  const [abierto, setAbierto] = useState(false)
  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-6 px-4">
        <a href="#inicio"><Logo /></a>
        <nav className="hidden items-center gap-8 text-[15px] text-slate-700 lg:flex">
          {ENLACES.map((e) => (
            <Enlace key={e.a} a={e.a}
              className="relative py-2 transition after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:scale-x-0 after:bg-ueb-900 after:transition hover:text-ueb-900 hover:after:scale-x-100">
              {e.texto}
            </Enlace>
          ))}
        </nav>
        <div className="hidden items-center gap-4 lg:flex">
          <Link to="/geoportal"
            className="flex items-center gap-2 rounded bg-ueb-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-ueb-700">
            Geoportal <ArrowRight className="size-4" />
          </Link>
          <Link to="/admin/login" title="Administración" className="rounded-full p-2 text-slate-600 hover:bg-slate-100 hover:text-ueb-900">
            <UserRound className="size-5" />
          </Link>
        </div>
        <button className="rounded p-2 text-ueb-900 lg:hidden" onClick={() => setAbierto(!abierto)} aria-label="Menú">
          {abierto ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>
      {abierto && (
        <nav className="flex flex-col border-t border-slate-100 bg-white px-4 py-2 lg:hidden">
          {ENLACES.map((e) => (
            <Enlace key={e.a} a={e.a} className="border-b border-slate-100 py-3 text-slate-700" onClick={() => setAbierto(false)}>
              {e.texto}
            </Enlace>
          ))}
          <Link to="/geoportal" className="py-3 font-semibold text-ueb-900">Geoportal →</Link>
          <Link to="/admin/login" className="py-3 text-sm text-slate-500">Administración</Link>
        </nav>
      )}
    </header>
  )
}

function BotonSubir() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const alDesplazar = () => setVisible(window.scrollY > 600)
    window.addEventListener('scroll', alDesplazar, { passive: true })
    return () => window.removeEventListener('scroll', alDesplazar)
  }, [])
  return (
    <a href="#inicio" aria-label="Volver arriba"
      className={`fixed right-6 bottom-6 z-40 flex size-12 items-center justify-center rounded-full bg-white text-ueb-rojo shadow-lg ring-1 ring-slate-200 transition hover:-translate-y-0.5
        ${visible ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
      <ChevronUp className="size-6" />
    </a>
  )
}

export default function Inicio() {
  const [emprendimientos, setEmprendimientos] = useState([])
  const [anuncios, setAnuncios] = useState(null)
  const [fotos, setFotos] = useState([])

  useEffect(() => {
    api.get('/emprendimientos').then(({ data }) => setEmprendimientos(data)).catch(() => {})
    api.get('/parroquias/imagenes').then(({ data }) => setFotos(data)).catch(() => {})
    api.get('/anuncios', { params: { limite: 12 } }).then(({ data }) => setAnuncios(data)).catch(() => setAnuncios([]))
  }, [])

  const cifras = [
    { valor: emprendimientos.length, texto: 'Emprendimientos', icono: Factory },
    { valor: new Set(emprendimientos.map((e) => e.parroquia?.id_canton)).size, texto: 'Cantones', icono: Map },
    { valor: new Set(emprendimientos.map((e) => e.id_parroquia)).size, texto: 'Parroquias', icono: MapPin },
    { valor: anuncios?.length ?? 0, texto: 'Anuncios', icono: Megaphone },
  ]

  return (
    <div className="bg-white text-slate-800">
      <Cabecera />

      {/* ── Portada ─────────────────────────────────────────────────── */}
      <section id="inicio" className="relative scroll-mt-20 overflow-hidden bg-ueb-900 bg-cover bg-center text-white"
        style={{ backgroundImage: "linear-gradient(90deg, rgba(0,29,63,.97) 0%, rgba(0,29,63,.85) 45%, rgba(0,29,63,.35) 100%), url('/img/portada.jpg'), linear-gradient(135deg, #001d3f, #13386a)" }}>
        <div className="mx-auto max-w-7xl px-4 pt-20 pb-32 sm:pt-28 sm:pb-40">
          <p className="flex items-center gap-3 text-sm font-medium tracking-wider text-slate-300 uppercase">
            <span className="h-0.5 w-10 bg-ueb-rojo" /> {SITIO.bienvenida.etiqueta}
          </p>
          <h1 className="mt-6 max-w-3xl font-serif text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl lg:text-7xl">
            {SITIO.bienvenida.titulo}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">{SITIO.bienvenida.texto}</p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to="/geoportal"
              className="flex items-center gap-2 rounded bg-white px-6 py-3.5 font-semibold text-ueb-900 transition hover:bg-slate-100">
              {SITIO.bienvenida.boton} <ArrowRight className="size-5" />
            </Link>
            <a href="#anuncios" className="rounded border border-white/40 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10">
              Ver anuncios
            </a>
          </div>
        </div>
      </section>

      {/* ── Cifras ──────────────────────────────────────────────────── */}
      <section className="relative mx-auto -mt-16 max-w-6xl px-4">
        <div className="grid grid-cols-2 divide-slate-100 rounded-lg bg-white shadow-xl ring-1 ring-slate-100 md:grid-cols-4 md:divide-x">
          {cifras.map(({ valor, texto, icono: Icono }) => (
            <div key={texto} className="flex items-center gap-4 px-6 py-7">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ueb-50 text-ueb-900">
                <Icono className="size-6" />
              </span>
              <div>
                <p className="font-serif text-4xl leading-none font-semibold text-ueb-900">{valor}</p>
                <p className="mt-1 text-sm text-slate-500">{texto}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Accesos ─────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 py-24 text-center">
        <Titulo>Explore la plataforma</Titulo>
        <div className="mt-14 grid grid-cols-2 gap-y-12 sm:grid-cols-3 lg:grid-cols-5">
          {ACCESOS.map(({ texto, a, icono: Icono }) => (
            <Enlace key={texto} a={a} className="group flex flex-col items-center gap-5">
              <span className="flex size-32 items-center justify-center rounded-full bg-ueb-900 text-white shadow-[0_18px_40px_-12px_rgba(0,29,63,.55)] transition duration-300 group-hover:-translate-y-1.5 group-hover:bg-ueb-700">
                <Icono className="size-12" strokeWidth={1.75} />
              </span>
              <span className="font-semibold text-slate-600 group-hover:text-ueb-900">{texto}</span>
            </Enlace>
          ))}
        </div>
      </section>

      {/* ── Plataforma informativa ──────────────────────────────────── */}
      <section id="plataforma" className="scroll-mt-20 pb-24">
        <Titulo className="px-4 text-center">Plataforma Informativa</Titulo>
        <div className="mx-auto mt-14 grid max-w-7xl grid-cols-1 md:grid-cols-3">
          {SITIO.tarjetas.map((t, i) => {
            const azul = i === 1
            return (
              <article key={t.titulo} className={`flex flex-col px-10 py-14 ${azul ? 'bg-ueb-900 text-white' : 'bg-slate-100'}`}>
                <h3 className={`font-serif text-4xl font-semibold tracking-tight ${azul ? 'text-white' : 'text-slate-900'}`}>{t.titulo}</h3>
                <p className={`mt-6 flex-1 leading-relaxed ${azul ? 'text-slate-300' : 'text-slate-600'}`}>{t.texto}</p>
                <Enlace a={t.enlace.a}
                  className={`mt-8 flex items-center justify-between gap-4 border px-6 py-4 text-lg transition
                    ${azul ? 'border-white/80 text-white hover:bg-white hover:text-ueb-900' : 'border-slate-800 text-slate-800 hover:bg-ueb-900 hover:text-white'}`}>
                  {t.enlace.texto} <ArrowRight className="size-5 shrink-0" />
                </Enlace>
              </article>
            )
          })}
        </div>
      </section>

      {/* ── Collage de parroquias ───────────────────────────────────── */}
      <section id="parroquias" className="scroll-mt-20 mx-auto max-w-7xl px-4 pb-24">
        <div className="text-center">
          <p className="flex items-center justify-center gap-3 text-sm font-medium tracking-wider text-ueb-rojo uppercase">
            <span className="h-0.5 w-10 bg-ueb-rojo" /> Territorio <span className="h-0.5 w-10 bg-ueb-rojo" />
          </p>
          <Titulo className="mt-3">Nuestras parroquias</Titulo>
          <p className="mx-auto mt-4 max-w-2xl text-slate-600">{SITIO.parroquias}</p>
        </div>
        {fotos.length
          ? <CollageParroquias fotos={fotos} />
          : <p className="mt-10 text-center text-slate-500">Pronto publicaremos fotos de las parroquias de la provincia.</p>}
      </section>

      {/* ── Anuncios ────────────────────────────────────────────────── */}
      <section id="anuncios" className="scroll-mt-20 bg-ueb-50 py-24">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-3 text-sm font-medium tracking-wider text-ueb-rojo uppercase">
                <span className="h-0.5 w-10 bg-ueb-rojo" /> Novedades
              </p>
              <Titulo className="mt-3">Anuncios de los emprendimientos</Titulo>
            </div>
            <p className="max-w-sm text-slate-600">Productos, ofertas y novedades. Puede dar “me gusta” y comentar sin registrarse.</p>
          </div>
          {anuncios === null ? (
            <p className="mt-12 text-center text-slate-500">Cargando anuncios…</p>
          ) : anuncios.length === 0 ? (
            <p className="mt-12 text-center text-slate-500">Todavía no hay anuncios publicados.</p>
          ) : (
            <div className="mt-12 grid grid-cols-1 items-start gap-8 md:grid-cols-2 lg:grid-cols-3">
              {anuncios.map((a) => <TarjetaAnuncio key={a.id_anuncio} anuncio={a} conEmprendimiento />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Conócenos ───────────────────────────────────────────────── */}
      <section id="conocenos" className="scroll-mt-20 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-24 lg:grid-cols-2">
        <div>
          <p className="flex items-center gap-3 text-sm font-medium tracking-wider text-ueb-rojo uppercase">
            <span className="h-0.5 w-10 bg-ueb-rojo" /> {SITIO.institucion}
          </p>
          <Titulo className="mt-3">Conócenos</Titulo>
          <p className="mt-6 text-lg leading-relaxed text-slate-600">{SITIO.conocenos}</p>
          <Link to="/geoportal"
            className="mt-10 inline-flex items-center gap-2 rounded bg-ueb-900 px-6 py-3.5 font-semibold text-white transition hover:bg-ueb-700">
            Explorar el geoportal <ArrowRight className="size-5" />
          </Link>
        </div>
        <ul className="space-y-5 bg-ueb-900 p-10 text-white sm:p-12">
          {SITIO.destacados.map((d) => (
            <li key={d} className="flex items-start gap-4 text-lg">
              <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-ueb-900">
                <Check className="size-4" strokeWidth={3} />
              </span>
              {d}
            </li>
          ))}
        </ul>
      </section>

      {/* ── Pie ─────────────────────────────────────────────────────── */}
      <footer className="bg-ueb-900 text-slate-300">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 md:grid-cols-3">
          <div>
            <Logo tono="claro" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-400">
              Geoportal de emprendimientos manufactureros de la provincia Bolívar.
            </p>
          </div>
          <div>
            <h4 className="font-serif text-xl font-semibold text-white">Navegación</h4>
            <ul className="mt-4 space-y-2 text-sm">
              {[...ENLACES, { texto: 'Geoportal', a: '/geoportal' }].map((e) => (
                <li key={e.texto}><Enlace a={e.a} className="hover:text-white">{e.texto}</Enlace></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-serif text-xl font-semibold text-white">{SITIO.institucion}</h4>
            <p className="mt-4 text-sm leading-relaxed">Grupo de investigación<br />Guaranda, provincia Bolívar, Ecuador</p>
          </div>
        </div>
        <p className="border-t border-white/10 py-5 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} {SITIO.institucion}
        </p>
      </footer>

      <BotonSubir />
    </div>
  )
}
