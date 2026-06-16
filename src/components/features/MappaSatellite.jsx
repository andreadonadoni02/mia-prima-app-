import { useState, useRef, useEffect } from 'react'
import {
  MapContainer, TileLayer, Polygon, CircleMarker,
  useMapEvents, useMap,
} from 'react-leaflet'
import { Trash2, MousePointer2, CheckCircle2, SquareDashedMousePointer } from 'lucide-react'

// ── Layer satellite ESRI World Imagery (gratuito, no API key) ─────────────
const TILE_URL     = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
const ATTRIBUTION  = '© Esri — Esri, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN'

// ── Formula di Gauss (Shoelace) su proiezione piana locale ────────────────
// Precisa per aree fino a qualche km² (tetti: < 1.000 m²)
function calcolaAreaMq(punti) {
  const n = punti.length
  if (n < 3) return 0
  const lat0 = punti[0].lat
  const lon0 = punti[0].lng
  const mPerLat = 111320
  const mPerLon = 111320 * Math.cos((lat0 * Math.PI) / 180)
  const xy = punti.map((p) => ({
    x: (p.lng - lon0) * mPerLon,
    y: (p.lat - lat0) * mPerLat,
  }))
  let area = 0
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    area += xy[i].x * xy[j].y - xy[j].x * xy[i].y
  }
  return Math.abs(area / 2)
}

// ── Centra la mappa sulle coordinate quando cambiano ──────────────────────
function CentratoreMap({ lat, lon }) {
  const map = useMap()
  const prev = useRef({ lat: null, lon: null })
  useEffect(() => {
    if (lat && lon && (prev.current.lat !== lat || prev.current.lon !== lon)) {
      map.flyTo([lat, lon], 19, { duration: 1.5 })
      prev.current = { lat, lon }
    }
  }, [lat, lon, map])
  return null
}

// ── Invalida la dimensione quando la mappa torna visibile (tab switch) ────
function MapRivalidatore({ attivo }) {
  const map = useMap()
  useEffect(() => {
    if (attivo) {
      const t = setTimeout(() => map.invalidateSize(), 80)
      return () => clearTimeout(t)
    }
  }, [attivo, map])
  return null
}

// ── Gestisce click (aggiungi punto) e dblclick (chiudi poligono) ──────────
function GestoreDisegno({ abilitato, onPunto, onChiudi }) {
  const timer = useRef(null)
  useMapEvents({
    click(e) {
      if (!abilitato) return
      clearTimeout(timer.current)
      timer.current = setTimeout(() => onPunto(e.latlng), 180)
    },
    dblclick(e) {
      if (!abilitato) return
      clearTimeout(timer.current)
      onChiudi()
    },
  })
  return null
}

// ── Componente principale ─────────────────────────────────────────────────
export default function MappaSatellite({ lat, lon, onSuperficieCalcolata, attivo }) {
  const [punti, setPunti]   = useState([])
  const [chiuso, setChiuso] = useState(false)
  const [areaMq, setAreaMq] = useState(null)

  const aggiungiPunto = (latlng) => {
    if (chiuso) return
    const nuovi = [...punti, latlng]
    setPunti(nuovi)
    if (nuovi.length >= 3) {
      const a = Math.round(calcolaAreaMq(nuovi))
      setAreaMq(a)
      onSuperficieCalcolata(a)
    }
  }

  const chiudiPoligono = () => {
    if (punti.length < 3) return
    setChiuso(true)
    const a = Math.round(calcolaAreaMq(punti))
    setAreaMq(a)
    onSuperficieCalcolata(a)
  }

  const cancella = () => {
    setPunti([])
    setChiuso(false)
    setAreaMq(null)
  }

  const posizioni = punti.map((p) => [p.lat, p.lng])

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[41.9, 12.5]}
        zoom={6}
        style={{ height: '100%', width: '100%' }}
        doubleClickZoom={false}
      >
        <TileLayer url={TILE_URL} attribution={ATTRIBUTION} maxZoom={20} />
        <CentratoreMap lat={lat} lon={lon} />
        <MapRivalidatore attivo={attivo} />
        <GestoreDisegno
          abilitato={!chiuso}
          onPunto={aggiungiPunto}
          onChiudi={chiudiPoligono}
        />

        {/* Poligono (tratteggiato durante il disegno, pieno dopo chiusura) */}
        {posizioni.length >= 2 && (
          <Polygon
            positions={posizioni}
            pathOptions={{
              color: '#3b82f6',
              weight: 2.5,
              fillColor: '#3b82f6',
              fillOpacity: chiuso ? 0.30 : 0.15,
              dashArray: chiuso ? undefined : '8 5',
            }}
          />
        )}

        {/* Punti disegnati */}
        {posizioni.map((pos, i) => (
          <CircleMarker
            key={i}
            center={pos}
            radius={i === 0 ? 7 : 5}
            pathOptions={{
              color: '#2563eb',
              fillColor: i === 0 ? '#2563eb' : '#ffffff',
              fillOpacity: 1,
              weight: 2,
            }}
          />
        ))}
      </MapContainer>

      {/* ── Banner istruzione / stato ── */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-[1000] pointer-events-none">
        <div className="bg-white/92 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg border border-white/60 text-xs whitespace-nowrap">
          {!chiuso ? (
            punti.length === 0 ? (
              <span className="flex items-center gap-1.5 text-gray-600">
                <SquareDashedMousePointer size={13} className="text-indigo-500 shrink-0" />
                Clicca sul tetto per disegnare il perimetro · Doppio click per chiudere
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-indigo-600 font-medium">
                <MousePointer2 size={13} className="shrink-0" />
                {punti.length} punt{punti.length === 1 ? 'o' : 'i'} — continua a cliccare · Doppio click per chiudere
                {areaMq && (
                  <span className="ml-2 bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full text-[10px] font-semibold">
                    ~ {areaMq.toLocaleString('it-IT')} m²
                  </span>
                )}
              </span>
            )
          ) : (
            <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
              <CheckCircle2 size={13} className="shrink-0" />
              Superficie: {areaMq?.toLocaleString('it-IT')} m² — campo &quot;Superficie tetto&quot; aggiornato
            </span>
          )}
        </div>
      </div>

      {/* ── Bottone cancella disegno ── */}
      {punti.length > 0 && (
        <button
          onClick={cancella}
          className="absolute bottom-7 left-3 z-[1000] flex items-center gap-1.5 bg-white/95 text-rose-500 text-xs font-semibold px-3 py-2 rounded-xl shadow-md border border-gray-100 hover:bg-rose-50 transition-colors"
        >
          <Trash2 size={12} />
          Cancella disegno
        </button>
      )}

      {/* ── Badge zoom informativo (solo prima di avere coordinate) ── */}
      {!lat && !lon && (
        <div className="absolute bottom-7 right-3 z-[1000] pointer-events-none">
          <div className="bg-black/50 text-white text-[10px] px-2.5 py-1 rounded-lg">
            Inserisci l'indirizzo nel form per centrare la mappa
          </div>
        </div>
      )}
    </div>
  )
}
