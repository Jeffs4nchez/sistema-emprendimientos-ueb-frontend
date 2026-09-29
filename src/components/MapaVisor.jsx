import L from 'leaflet'
import { useEffect, useState } from 'react'
import { LayersControl, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import api from '../api/axios'

const { BaseLayer } = LayersControl

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

function AjustarVista({ ubicaciones }) {
  const map = useMap()
  useEffect(() => {
    if (ubicaciones.length > 0) {
      const bounds = ubicaciones.map(s => [parseFloat(s.latitud), parseFloat(s.longitud)])
      map.fitBounds(bounds, { padding: [40, 40] })
    }
  }, [ubicaciones, map])
  return null
}

export default function MapaVisor() {
  const [emprendimientos, setEmprendimientos] = useState([])
  const [ubicaciones, setUbicaciones]           = useState([])
  const [cargando, setCargando]               = useState(true)

  useEffect(() => {
    api.get('/emprendimientos')
      .then(({ data }) => {
        setEmprendimientos(data)
        const todas = data.flatMap(emp =>
          emp.ubicaciones.map(s => ({ ...s, nombre_emp: emp.nombre_emprendimiento }))
        )
        setUbicaciones(todas)
      })
      .finally(() => setCargando(false))
  }, [])

  const centroGuaranda = [-1.5997, -78.9997]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{
        padding: '10px 16px',
        background: '#1e293b',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #334155'
      }}>
        <span style={{ fontWeight: 600, fontSize: 15 }}>
          Visor de Emprendimientos — Provincia Bolívar
        </span>
        <span style={{ fontSize: 13, color: '#94a3b8' }}>
          {cargando ? 'Cargando...' : `${emprendimientos.length} emprendimientos · ${ubicaciones.length} ubicaciones`}
        </span>
      </div>

      <MapContainer
        center={centroGuaranda}
        zoom={12}
        style={{ flex: 1, width: '100%' }}
        zoomControl={true}
      >
        <LayersControl position="topright">

          <BaseLayer checked name="Calles (OpenStreetMap)">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </BaseLayer>

          <BaseLayer name="Satélite (Esri)">
            <TileLayer
              attribution='&copy; <a href="https://www.esri.com">Esri</a>'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </BaseLayer>

          <BaseLayer name="Satélite + Calles">
            <TileLayer
              attribution='&copy; <a href="https://www.esri.com">Esri</a>'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </BaseLayer>

          <BaseLayer name="Mapa Oscuro (CartoDB)">
            <TileLayer
              attribution='&copy; <a href="https://carto.com">CartoDB</a>'
              url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            />
          </BaseLayer>

          <BaseLayer name="Mapa Claro (CartoDB)">
            <TileLayer
              attribution='&copy; <a href="https://carto.com">CartoDB</a>'
              url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />
          </BaseLayer>

        </LayersControl>

        {ubicaciones.map(s => (
          <Marker
            key={s.id_sucursal}
            position={[parseFloat(s.latitud), parseFloat(s.longitud)]}
          >
            <Popup>
              <strong>{s.nombre_emp}</strong>
              {s.nombre && <><br />{s.nombre}</>}
              {s.direccion && <><br />{s.direccion}</>}
            </Popup>
          </Marker>
        ))}

        {ubicaciones.length > 0 && <AjustarVista ubicaciones={ubicaciones} />}
      </MapContainer>
    </div>
  )
}
