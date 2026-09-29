// Páginas de catálogos: cantones, parroquias, actividades CIIU, tipos de negocio y categorías.
import { Briefcase, Factory, Map, MapPinned, Tags } from 'lucide-react'
import { useMemo, useState } from 'react'
import PaginaCrud from '../../components/admin/PaginaCrud'
import { Insignia, Selector } from '../../components/ui'
import useCatalogo from '../../hooks/useCatalogo'

const estadoColumna = { titulo: 'Estado', render: (f) => f.estado
  ? <Insignia color="verde">Activo</Insignia> : <Insignia color="gris">Inactivo</Insignia> }

export function Cantones() {
  return (
    <PaginaCrud titulo="Cantones" singular="Cantón" icono={Map} endpoint="/admin/cantones" idKey="id_canton"
      descripcion="Cantones de la provincia Bolívar."
      columnas={[{ campo: 'nombre', titulo: 'Nombre', clase: 'font-medium' }, estadoColumna]}
      campos={[
        { nombre: 'nombre', etiqueta: 'Nombre', requerido: true, ancho: 'completo', max: 100 },
        { nombre: 'estado', etiqueta: 'Activo', tipo: 'checkbox' },
      ]}
      inicial={{ estado: true }} />
  )
}

export function Parroquias() {
  const { datos: cantones } = useCatalogo('/cantones')
  const [canton, setCanton] = useState('')
  const opcionesCanton = cantones.map((c) => ({ value: c.id_canton, label: c.nombre }))

  const filtros = useMemo(() => ({
    predicado: (p) => !canton || String(p.id_canton) === canton,
    control: <Selector value={canton} onChange={(e) => setCanton(e.target.value)} opciones={opcionesCanton}
      vacio="Todos los cantones" className="w-auto" />,
  }), [canton, opcionesCanton])

  return (
    <PaginaCrud titulo="Parroquias" singular="Parroquia" femenino icono={MapPinned} endpoint="/admin/parroquias" idKey="id_parroquia"
      descripcion="Parroquias urbanas y rurales de cada cantón (sirve para el indicador urbano/rural)."
      filtros={filtros}
      columnas={[
        { campo: 'nombre', titulo: 'Parroquia', clase: 'font-medium' },
        { titulo: 'Cantón', render: (f) => f.canton?.nombre },
        { titulo: 'Tipo', render: (f) => <Insignia color={f.tipo === 'urbana' ? 'azul' : 'ambar'}>{f.tipo === 'urbana' ? 'Urbana' : 'Rural'}</Insignia> },
      ]}
      campos={[
        { nombre: 'nombre', etiqueta: 'Nombre', requerido: true, max: 100 },
        { nombre: 'id_canton', etiqueta: 'Cantón', tipo: 'select', requerido: true, opciones: opcionesCanton },
        { nombre: 'tipo', etiqueta: 'Tipo', tipo: 'select', requerido: true,
          opciones: [{ value: 'urbana', label: 'Urbana' }, { value: 'rural', label: 'Rural' }] },
      ]}
      inicial={{ tipo: 'rural', id_canton: canton }} />
  )
}

const NIVELES = { seccion: 'Sección', division: 'División', grupo: 'Grupo', clase: 'Clase' }
const SANGRIA = { seccion: '', division: 'pl-4', grupo: 'pl-8', clase: 'pl-12' }

export function Actividades() {
  const { datos: actividades, recargar } = useCatalogo('/actividades')
  const [nivel, setNivel] = useState('')
  const porId = useMemo(() => Object.fromEntries(actividades.map((a) => [a.id_actividad, a])), [actividades])

  const filtros = useMemo(() => ({
    predicado: (a) => !nivel || a.nivel === nivel,
    control: <Selector value={nivel} onChange={(e) => setNivel(e.target.value)} vacio="Todos los niveles" className="w-auto"
      opciones={Object.entries(NIVELES).map(([value, label]) => ({ value, label }))} />,
  }), [nivel])

  return (
    <PaginaCrud titulo="Actividades económicas (CIIU)" singular="Actividad" femenino icono={Factory}
      endpoint="/admin/actividades" idKey="id_actividad" buscarEn={['codigo_ciiu', 'nombre']}
      descripcion="Clasificación CIIU Rev. 4 del INEC: Sección → División → Grupo → Clase."
      filtros={filtros} alCargar={recargar}
      etiqueta={(f) => `${f.codigo_ciiu} ${f.nombre}`}
      columnas={[
        { campo: 'codigo_ciiu', titulo: 'Código', clase: 'font-mono font-medium whitespace-nowrap' },
        { titulo: 'Nombre', render: (f) => <span className={SANGRIA[f.nivel]}>{f.nombre}</span> },
        { titulo: 'Nivel', render: (f) => <Insignia color={f.nivel === 'clase' ? 'azul' : 'gris'}>{NIVELES[f.nivel]}</Insignia> },
        { titulo: 'Pertenece a', render: (f) => porId[f.id_padre]?.codigo_ciiu ?? '—', clase: 'font-mono text-slate-500' },
      ]}
      campos={[
        { nombre: 'codigo_ciiu', etiqueta: 'Código CIIU', requerido: true, max: 10, ayuda: 'Ej.: C1050' },
        { nombre: 'nivel', etiqueta: 'Nivel', tipo: 'select', requerido: true,
          opciones: Object.entries(NIVELES).map(([value, label]) => ({ value, label })) },
        { nombre: 'nombre', etiqueta: 'Nombre', requerido: true, ancho: 'completo', max: 255 },
        { nombre: 'id_padre', etiqueta: 'Pertenece a', tipo: 'select', ancho: 'completo',
          ayuda: 'Obligatorio salvo para una sección.',
          opciones: actividades.filter((a) => a.nivel !== 'clase')
            .map((a) => ({ value: a.id_actividad, label: `${a.codigo_ciiu} — ${a.nombre}` })) },
        { nombre: 'estado', etiqueta: 'Activa', tipo: 'checkbox' },
      ]}
      inicial={{ estado: true, nivel: 'clase' }} />
  )
}

export function TiposNegocio() {
  return (
    <PaginaCrud titulo="Tipos de negocio" singular="Tipo de negocio" icono={Briefcase}
      endpoint="/admin/tipos-negocio" idKey="id_tipo_negocio"
      descripcion="Familiar, individual, asociativo, cooperativo, etc."
      columnas={[
        { campo: 'nombre', titulo: 'Nombre', clase: 'font-medium' },
        { campo: 'descripcion', titulo: 'Descripción', clase: 'text-slate-600' },
      ]}
      campos={[
        { nombre: 'nombre', etiqueta: 'Nombre', requerido: true, ancho: 'completo', max: 100 },
        { nombre: 'descripcion', etiqueta: 'Descripción', ancho: 'completo', max: 255 },
      ]} />
  )
}

export function Categorias() {
  return (
    <PaginaCrud titulo="Categorías de producto" singular="Categoría" femenino icono={Tags}
      endpoint="/admin/categorias-producto" idKey="id_categoria"
      descripcion="Agrupan los productos que elaboran los emprendimientos."
      columnas={[
        { campo: 'nombre', titulo: 'Nombre', clase: 'font-medium' },
        { campo: 'descripcion', titulo: 'Descripción', clase: 'text-slate-600' },
      ]}
      campos={[
        { nombre: 'nombre', etiqueta: 'Nombre', requerido: true, ancho: 'completo', max: 100 },
        { nombre: 'descripcion', etiqueta: 'Descripción', ancho: 'completo', max: 255 },
      ]} />
  )
}
