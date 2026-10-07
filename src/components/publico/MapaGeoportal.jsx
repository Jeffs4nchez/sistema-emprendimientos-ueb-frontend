import { useEffect, useMemo, useRef } from 'react'
import { MapContainer, Marker, Popup, useMap } from 'react-leaflet'
import CapasBase, { CENTRO_BOLIVAR } from '../mapa/CapasBase'
import Carrusel from './Carrusel'
import { camposPunto } from './camposPunto'

function PopupPunto({ e, u, onVerFicha }) {
  return (
    <div className="w-60">
      <h3 className="mb-2 text-center text-base font-bold text-ueb-900">{e.nombre_emprendimiento}</h3>
      <Carrusel imagenes={e.imagenes} alto={e.imagenes?.length ? 'h-36' : 'h-20'} className="mb-2" />
      <dl className="space-y-0.5 text-xs leading-snug">
        {camposPunto(e, u).map(([k, v]) => (
          <div key={k}>
            <dt className="inline font-bold text-slate-900">{k}: </dt>
            <dd className={`inline ${v ? 'text-slate-700' : 'text-slate-400 italic'}`}>{v || 'No registrado'}</dd>
          </div>
        ))}
      </dl>
      <button onClick={() => onVerFicha(e.id_emprendimiento)}
        className="mt-3 w-full rounded-md bg-ueb-900 py-1.5 text-xs font-semibold text-white hover:bg-ueb-700">
        Ver ficha y anuncios
      </button>
    </div>
  )
}

/** Ajusta la vista a los puntos visibles cuando cambian los filtros. */
function AjustarVista({ puntos }) {
  const map = useMap()
  const clave = puntos.map((p) => p.join()).join('|')
  useEffect(() => {
    if (puntos.length === 1) map.setView(puntos[0], 16)
    else if (puntos.length > 1) map.fitBounds(puntos, { padding: [40, 40], maxZoom: 16 })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, map])
  return null
}

/** Vuela al primer punto de un emprendimiento y abre su ventana. */
function Enfocar({ enfoque, emprendimientos, marcadores }) {
  const map = useMap()
  useEffect(() => {
    if (!enfoque) return
    const u = emprendimientos.find((e) => e.id_emprendimiento === enfoque.id)?.ubicaciones?.[0]
    const marcador = u && marcadores.current.get(u.id_ubicacion)
    if (!marcador) return
    map.flyTo(marcador.getLatLng(), 17, { duration: 0.8 })
    map.once('moveend', () => marcador.openPopup())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enfoque, map])
  return null
}

export default function MapaGeoportal({ emprendimientos, enfoque, onVerFicha }) {
  const marcadores = useRef(new Map())   // id_ubicacion → marcador de Leaflet
  const ubicaciones = useMemo(() => emprendimientos.flatMap((e) =>
    (e.ubicaciones ?? []).map((u) => ({ u, e }))), [emprendimientos])
  const puntos = useMemo(() => ubicaciones.map(({ u }) => [Number(u.latitud), Number(u.longitud)]), [ubicaciones])

  return (
    <MapContainer center={CENTRO_BOLIVAR} zoom={9} className="h-full w-full">
      <CapasBase />
      {ubicaciones.map(({ u, e }) => (
        <Marker key={u.id_ubicacion} position={[Number(u.latitud), Number(u.longitud)]}
          ref={(m) => { if (m) marcadores.current.set(u.id_ubicacion, m); else marcadores.current.delete(u.id_ubicacion) }}>
          <Popup maxWidth={280}><PopupPunto e={e} u={u} onVerFicha={onVerFicha} /></Popup>
        </Marker>
      ))}
      <AjustarVista puntos={puntos} />
      <Enfocar enfoque={enfoque} emprendimientos={emprendimientos} marcadores={marcadores} />
    </MapContainer>
  )
}
