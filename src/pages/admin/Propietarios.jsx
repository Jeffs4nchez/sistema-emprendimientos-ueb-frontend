import { Users } from 'lucide-react'
import PaginaCrud from '../../components/admin/PaginaCrud'
import { Insignia } from '../../components/ui'

export const GENEROS = [
  { value: 'femenino', label: 'Femenino' },
  { value: 'masculino', label: 'Masculino' },
  { value: 'otro', label: 'Otro' },
]

export const CAMPOS_PROPIETARIO = [
  { nombre: 'nombres', etiqueta: 'Nombres', requerido: true, max: 100 },
  { nombre: 'apellidos', etiqueta: 'Apellidos', requerido: true, max: 100 },
  { nombre: 'identificacion', etiqueta: 'Cédula / RUC', max: 13 },
  { nombre: 'genero', etiqueta: 'Género', tipo: 'select', opciones: GENEROS },
  { nombre: 'celular', etiqueta: 'Celular', max: 15 },
  { nombre: 'correo', etiqueta: 'Correo', tipo: 'email', max: 150 },
]

export default function Propietarios() {
  return (
    <PaginaCrud titulo="Propietarios" singular="Propietario" icono={Users}
      endpoint="/admin/propietarios" idKey="id_propietario"
      descripcion="Datos personales protegidos (LOPDP): solo se muestran en el panel de administración."
      buscarEn={['nombres', 'apellidos', 'identificacion']}
      etiqueta={(f) => `${f.nombres} ${f.apellidos}`}
      columnas={[
        { titulo: 'Nombre', clase: 'font-medium', render: (f) => `${f.apellidos} ${f.nombres}` },
        { campo: 'identificacion', titulo: 'Cédula / RUC', clase: 'font-mono' },
        { titulo: 'Género', render: (f) => f.genero
          ? <Insignia color={f.genero === 'femenino' ? 'ambar' : 'azul'}>{GENEROS.find((g) => g.value === f.genero)?.label}</Insignia> : '—' },
        { campo: 'celular', titulo: 'Celular' },
        { campo: 'correo', titulo: 'Correo', clase: 'text-slate-600' },
      ]}
      campos={CAMPOS_PROPIETARIO} />
  )
}
