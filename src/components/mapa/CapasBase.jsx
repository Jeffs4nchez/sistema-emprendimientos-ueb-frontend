import L from 'leaflet'
import iconoRetina from 'leaflet/dist/images/marker-icon-2x.png'
import icono from 'leaflet/dist/images/marker-icon.png'
import sombra from 'leaflet/dist/images/marker-shadow.png'
import { useEffect, useRef, useState } from 'react'
import { LayerGroup, TileLayer } from 'react-leaflet'

// Iconos de Leaflet servidos por Vite (sin depender de un CDN)
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({ iconRetinaUrl: iconoRetina, iconUrl: icono, shadowUrl: sombra })

export const CENTRO_BOLIVAR = [-1.55, -79.05]

/** Marcador circular de color, para distinguir el punto que se está editando. */
export const iconoResaltado = L.divIcon({
  className: '',
  html: '<div style="width:22px;height:22px;border-radius:50%;background:#dc2626;border:3px solid #fff;box-shadow:0 0 0 2px #dc2626,0 2px 6px rgba(0,0,0,.4)"></div>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
})

const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services'

// En la provincia Bolívar, Esri solo tiene fotos hasta el nivel 18; en el 19 devuelve
// «Map data not yet available». Con maxNativeZoom, Leaflet amplía la foto del 18.
const ZOOM_SATELITE = 18
// En algunas zonas rurales tampoco hay fotos en niveles menores: debajo va una capa del nivel 13.
const ZOOM_RELLENO = 13

// Miniaturas: una tesela de Guaranda (zoom 13) de cada capa.
const CAPAS = {
  calles: { texto: 'Calles', miniatura: 'https://tile.openstreetmap.org/13/2298/4132.png' },
  satelite: { texto: 'Satélite', miniatura: `${ESRI}/World_Imagery/MapServer/tile/13/4132/2298` },
}
const CLAVE = 'capa-mapa'

function capaGuardada() {
  try {
    return CAPAS[localStorage.getItem(CLAVE)] ? localStorage.getItem(CLAVE) : 'calles'
  } catch {
    return 'calles'
  }
}

/** Botones con miniatura para cambiar entre calles y satélite (esquina superior derecha). */
function SelectorCapa({ capa, onCambiar }) {
  const caja = useRef(null)

  // Que los clics y la rueda del ratón sobre el selector no lleguen al mapa
  // (en el selector de ubicación, un clic en el mapa marca un punto).
  useEffect(() => {
    L.DomEvent.disableClickPropagation(caja.current)
    L.DomEvent.disableScrollPropagation(caja.current)
  }, [])

  return (
    <div ref={caja} className="absolute top-3 right-3 z-[1000] flex gap-1.5 rounded-xl bg-white p-1.5 shadow-lg ring-1 ring-black/10">
      {Object.entries(CAPAS).map(([clave, { texto, miniatura }]) => {
        const activa = capa === clave
        return (
          <button key={clave} type="button" onClick={() => onCambiar(clave)} aria-pressed={activa} title={`Ver mapa de ${texto.toLowerCase()}`}
            className="group flex w-16 flex-col items-center gap-1 rounded-lg p-0.5 sm:w-[4.5rem]">
            <span className={`block aspect-square w-full overflow-hidden rounded-md bg-slate-200 bg-cover bg-center transition
              ${activa ? 'ring-[3px] ring-ueb-900' : 'ring-1 ring-slate-300 group-hover:ring-2 group-hover:ring-ueb-700'}`}
              style={{ backgroundImage: `url('${miniatura}')` }} />
            <span className={`text-xs ${activa ? 'font-semibold text-ueb-900' : 'text-slate-600 group-hover:text-ueb-900'}`}>{texto}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function CapasBase() {
  const [capa, setCapa] = useState(capaGuardada)

  const cambiar = (nueva) => {
    setCapa(nueva)
    try { localStorage.setItem(CLAVE, nueva) } catch { /* sin almacenamiento: solo dura esta visita */ }
  }

  return (
    <>
      {capa === 'calles' ? (
        <TileLayer key="calles" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
      ) : (
        <LayerGroup key="satelite">
          {/* Relleno de baja resolución: se ve donde Esri no tiene foto detallada */}
          <TileLayer url={`${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`} maxZoom={19} maxNativeZoom={ZOOM_RELLENO} />
          {/* blankTile=false: si falta la foto, Esri responde 404 en vez de «Map data not yet available» */}
          <TileLayer attribution="&copy; Esri" url={`${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}?blankTile=false`}
            maxZoom={19} maxNativeZoom={ZOOM_SATELITE} />
          <TileLayer url={`${ESRI}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`}
            maxZoom={19} maxNativeZoom={ZOOM_SATELITE} />
        </LayerGroup>
      )}
      <SelectorCapa capa={capa} onCambiar={cambiar} />
    </>
  )
}
