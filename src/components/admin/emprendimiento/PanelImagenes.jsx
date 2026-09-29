import { ImagePlus, Images, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import api, { mensajeError, subirArchivo, urlArchivo } from '../../../api/axios'
import { useAvisos } from '../../../context/Avisos'
import { Boton, Confirmar, Tarjeta, Vacio } from '../../ui'

export default function PanelImagenes({ emprendimiento, onCambio }) {
  const avisar = useAvisos()
  const entrada = useRef(null)
  const base = `/admin/emprendimientos/${emprendimiento.id_emprendimiento}/imagenes`
  const imagenes = emprendimiento.imagenes ?? []
  const [subiendo, setSubiendo] = useState(null)   // { actual, total }
  const [eliminando, setEliminando] = useState(null)
  const [borrando, setBorrando] = useState(false)

  const subir = async (archivos) => {
    const lista = [...archivos]
    let errores = 0
    for (let i = 0; i < lista.length; i++) {
      setSubiendo({ actual: i + 1, total: lista.length })
      try {
        await subirArchivo(base, 'imagen', lista[i])
      } catch (e) {
        errores++
        avisar(`${lista[i].name}: ${mensajeError(e)}`, 'error')
      }
    }
    setSubiendo(null)
    if (entrada.current) entrada.current.value = ''
    if (errores < lista.length) avisar(`${lista.length - errores} imagen(es) subida(s).`)
    onCambio()
  }

  const eliminar = async () => {
    setBorrando(true)
    try {
      await api.delete(`${base}/${eliminando.id_imagen}`)
      avisar('Imagen eliminada.')
      setEliminando(null)
      onCambio()
    } catch (e) {
      avisar(mensajeError(e), 'error')
    } finally {
      setBorrando(false)
    }
  }

  return (
    <Tarjeta titulo="Galería de imágenes" acciones={
      <Boton icono={ImagePlus} cargando={Boolean(subiendo)} onClick={() => entrada.current?.click()}>
        {subiendo ? `Subiendo ${subiendo.actual} de ${subiendo.total}…` : 'Subir imágenes'}
      </Boton>}>
      <input ref={entrada} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files.length && subir(e.target.files)} />
      <p className="mb-4 text-sm text-slate-500">Formatos JPG, PNG o WEBP · máximo 5 MB por imagen. La primera se usa como portada.</p>

      {imagenes.length === 0 ? (
        <Vacio icono={Images} titulo="Sin imágenes" texto="Suba fotos del emprendimiento, sus productos o su local." />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {imagenes.map((img, i) => (
            <figure key={img.id_imagen} className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              <img src={urlArchivo(img.ruta)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              {i === 0 && <span className="absolute top-2 left-2 rounded bg-marca-600 px-1.5 py-0.5 text-xs text-white">Portada</span>}
              <button onClick={() => setEliminando(img)} title="Eliminar"
                className="absolute top-2 right-2 rounded-full bg-white/90 p-1.5 text-red-600 opacity-0 shadow transition group-hover:opacity-100 focus:opacity-100">
                <Trash2 className="size-4" />
              </button>
            </figure>
          ))}
        </div>
      )}

      <Confirmar abierto={eliminando !== null} cargando={borrando} onCerrar={() => setEliminando(null)} onConfirmar={eliminar}
        mensaje="La imagen se borrará definitivamente." />
    </Tarjeta>
  )
}
