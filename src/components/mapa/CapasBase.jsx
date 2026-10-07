import L from 'leaflet'
import iconoRetina from 'leaflet/dist/images/marker-icon-2x.png'
import icono from 'leaflet/dist/images/marker-icon.png'
import sombra from 'leaflet/dist/images/marker-shadow.png'
import { LayerGroup, LayersControl, TileLayer } from 'react-leaflet'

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

export default function CapasBase() {
  return (
    <LayersControl position="topright">
      <LayersControl.BaseLayer checked name="Calles (OpenStreetMap)">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
      </LayersControl.BaseLayer>
      <LayersControl.BaseLayer name="Satélite (Esri)">
        <TileLayer attribution="&copy; Esri" url={`${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`}
          maxZoom={19} maxNativeZoom={ZOOM_SATELITE} />
      </LayersControl.BaseLayer>
      <LayersControl.BaseLayer name="Satélite + nombres">
        <LayerGroup>
          <TileLayer attribution="&copy; Esri" url={`${ESRI}/World_Imagery/MapServer/tile/{z}/{y}/{x}`}
            maxZoom={19} maxNativeZoom={ZOOM_SATELITE} />
          <TileLayer url={`${ESRI}/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}`}
            maxZoom={19} maxNativeZoom={ZOOM_SATELITE} />
        </LayerGroup>
      </LayersControl.BaseLayer>
      <LayersControl.BaseLayer name="Mapa claro (CartoDB)">
        <TileLayer attribution='&copy; <a href="https://carto.com">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" maxZoom={19} />
      </LayersControl.BaseLayer>
      <LayersControl.BaseLayer name="Mapa oscuro (CartoDB)">
        <TileLayer attribution='&copy; <a href="https://carto.com">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" maxZoom={19} />
      </LayersControl.BaseLayer>
    </LayersControl>
  )
}
