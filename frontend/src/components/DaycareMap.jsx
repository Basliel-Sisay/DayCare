import { Circle, CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

const fallbackCenter = [9.03, 38.75]

function DaycareMap({ location, results, radiusKm }) {
  const center = location ? [location.latitude, location.longitude] : fallbackCenter

  return (
    <MapContainer key={`${center[0]}-${center[1]}`} className="daycare-map" center={center} zoom={13} scrollWheelZoom={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle
        center={center}
        radius={radiusKm * 1000}
        pathOptions={{ color: '#47745d', fillColor: '#47745d', fillOpacity: 0.08, weight: 1.5 }}
      />
      {results.map(({ daycare, distanceKm }) => (
        <CircleMarker
          key={daycare.id}
          center={[daycare.latitude, daycare.longitude]}
          radius={8}
          pathOptions={{ color: '#fffdf8', weight: 2, fillColor: '#bd593f', fillOpacity: 1 }}
        >
          <Popup>
            <strong>{daycare.name}</strong>
            <br />
            {distanceKm.toFixed(1)} km away
            {daycare.sample && <><br /><span>SAMPLE</span></>}
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}

export default DaycareMap
