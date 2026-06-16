import { useMemo, useRef, useState, useCallback, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, ContactShadows } from '@react-three/drei'
import { Map, Box } from 'lucide-react'
import FormCantiere from '../components/features/FormCantiere'
import CalcoloImpianto from '../components/features/CalcoloImpianto'
import GraficoMensile from '../components/features/GraficoMensile'
import MappaSatellite from '../components/features/MappaSatellite'
import { generaPDF } from '../lib/generaPDF'

// ─── Costanti geometria pannello ──────────────────────────────────────────
const PAN_W = 1.65   // larghezza pannello
const PAN_D = 0.95   // profondità pannello
const GAP   = 0.12   // gap tra pannelli
const TETTO_W = 10
const TETTO_D = 7.5
const TETTO_H = 0.22
const MAX_COLS = 5
const MAX_ROWS = 6
const INCLINAZIONE_DEFAULT = Math.PI / 6 // 30°

// ─── Calcola griglia pannelli ─────────────────────────────────────────────
function calcolaGriglia(numeroPannelli) {
  const visibili = Math.min(numeroPannelli, MAX_COLS * MAX_ROWS)
  const cols = Math.min(MAX_COLS, Math.max(1, Math.round(Math.sqrt(visibili * (TETTO_W / TETTO_D)))))
  const rows = Math.min(MAX_ROWS, Math.ceil(visibili / cols))
  const offsetX = ((cols - 1) * (PAN_W + GAP)) / 2
  const offsetZ = ((rows - 1) * (PAN_D + GAP)) / 2
  const yBase = TETTO_H / 2 + 0.025

  const posizioni = []
  for (let r = 0; r < rows && posizioni.length < visibili; r++) {
    for (let c = 0; c < cols && posizioni.length < visibili; c++) {
      posizioni.push([c * (PAN_W + GAP) - offsetX, yBase, r * (PAN_D + GAP) - offsetZ])
    }
  }
  return posizioni
}

// ─── Singolo pannello ─────────────────────────────────────────────────────
function Pannello({ position }) {
  const lineeV = useMemo(() => Array.from({ length: 5 }, (_, i) => -PAN_W / 2 + (i + 1) * (PAN_W / 6)), [])
  const lineeH = useMemo(() => Array.from({ length: 4 }, (_, i) => -PAN_D / 2 + (i + 1) * (PAN_D / 5)), [])

  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[PAN_W + 0.08, 0.045, PAN_D + 0.08]} />
        <meshStandardMaterial color="#b8b8b8" metalness={0.92} roughness={0.12} />
      </mesh>
      <mesh position={[0, 0.028, 0]} castShadow>
        <boxGeometry args={[PAN_W, 0.025, PAN_D]} />
        <meshStandardMaterial color="#0d1b4b" metalness={0.45} roughness={0.35} />
      </mesh>
      {lineeV.map((x, i) => (
        <mesh key={`v${i}`} position={[x, 0.042, 0]}>
          <boxGeometry args={[0.009, 0.006, PAN_D - 0.02]} />
          <meshStandardMaterial color="#1a3580" />
        </mesh>
      ))}
      {lineeH.map((z, i) => (
        <mesh key={`h${i}`} position={[0, 0.042, z]}>
          <boxGeometry args={[PAN_W - 0.02, 0.006, 0.009]} />
          <meshStandardMaterial color="#1a3580" />
        </mesh>
      ))}
    </group>
  )
}

// ─── Tetto dinamico ───────────────────────────────────────────────────────
function Tetto({ numeroPannelli = 12, angolo = INCLINAZIONE_DEFAULT }) {
  const posizioni = useMemo(() => calcolaGriglia(numeroPannelli), [numeroPannelli])

  return (
    <group rotation={[-angolo, 0, 0]} position={[0, 1.2, 0]}>
      <mesh receiveShadow castShadow>
        <boxGeometry args={[TETTO_W, TETTO_H, TETTO_D]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.88} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.05, TETTO_D / 2 + 0.06]} castShadow>
        <boxGeometry args={[TETTO_W + 0.12, 0.14, 0.12]} />
        <meshStandardMaterial color="#2e2e2e" roughness={0.9} />
      </mesh>
      {[-1, 1].map((l) => (
        <mesh key={l} position={[l * (TETTO_W / 2 + 0.06), -0.01, 0]} castShadow>
          <boxGeometry args={[0.12, TETTO_H + 0.1, TETTO_D + 0.12]} />
          <meshStandardMaterial color="#2e2e2e" roughness={0.9} />
        </mesh>
      ))}
      {posizioni.map((pos, i) => (
        <Pannello key={i} position={pos} />
      ))}
    </group>
  )
}

// ─── Sole animato ─────────────────────────────────────────────────────────
function Sole() {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (ref.current) ref.current.intensity = 1.6 + Math.sin(clock.elapsedTime * 0.5) * 0.15
  })
  return (
    <>
      <directionalLight
        ref={ref}
        position={[9, 14, 6]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={50}
        shadow-camera-left={-15}
        shadow-camera-right={15}
        shadow-camera-top={15}
        shadow-camera-bottom={-15}
        color="#fff8e7"
      />
      <mesh position={[9, 14, 6]}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color="#fff176" emissive="#ffcc00" emissiveIntensity={2} />
      </mesh>
    </>
  )
}

// ─── Scena 3D ─────────────────────────────────────────────────────────────
function Scena({ numeroPannelli, angolo }) {
  return (
    <>
      <color attach="background" args={['#e8ecf0']} />
      <fog attach="fog" args={['#e8ecf0', 30, 60]} />
      <ambientLight intensity={0.55} color="#d0e0ff" />
      <Sole />
      <directionalLight position={[-6, 3, -4]} intensity={0.3} color="#b0c8ff" />
      <Tetto numeroPannelli={numeroPannelli} angolo={angolo} />
      <ContactShadows position={[0, -2.8, 0]} opacity={0.45} scale={22} blur={2.5} far={6} color="#334155" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.81, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial color="#d4d8dd" roughness={1} metalness={0} />
      </mesh>
      <OrbitControls
        enablePan
        enableZoom
        enableRotate
        minDistance={6}
        maxDistance={28}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 0.5, 0]}
      />
    </>
  )
}

// ─── Overlay loading sulla canvas ─────────────────────────────────────────
function OverlayLoading() {
  return (
    <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center gap-3 z-10">
      <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
      <p className="text-sm font-medium text-indigo-700">Interrogazione PVGIS…</p>
      <p className="text-xs text-gray-400">Calcolo irradiazione solare reale</p>
    </div>
  )
}

// ─── Pagina principale ─────────────────────────────────────────────────────
export default function TettoFotovoltaico() {
  const [risultati, setRisultati] = useState(null)
  const [caricamento, setCaricamento] = useState(false)
  const [errore, setErrore] = useState(null)
  const [datiCantiere, setDatiCantiere] = useState(null)
  const [tabAttivo, setTabAttivo] = useState('3d')
  const [superficieDaMappa, setSuperficieDaMappa] = useState(null)

  const cambiaTab = (nuovoTab) => setTabAttivo(nuovoTab)

  // #region agent log MOUNT: overlay debug visibile
  useEffect(() => {
    document.title = `[DBG:MOUNTED tab=${tabAttivo}] GestionalePro`
    return () => { document.title = 'GestionalePro' }
  }, [tabAttivo])
  // #endregion

  // #region agent log DEBUG-OVERLAY: bandiera visiva che React sta girando
  const debugOverlay = (
    <div style={{position:'fixed',bottom:4,left:4,zIndex:99999,background:'#e53e3e',color:'#fff',padding:'4px 10px',borderRadius:6,fontSize:11,fontFamily:'monospace',pointerEvents:'none'}}>
      DBG tab={tabAttivo} | mount=✓
    </div>
  )
  // #endregion

  // ── Costanti economiche ───────────────────────────────────────────────────
  const AUTOCONSUMO_PER_UTENZA = {
    domestico:   0.30,
    commerciale: 0.60,
    industriale: 0.80,
  }
  const PREZZO_ENERGIA = 0.28   // €/kWh — tariffa media famiglie italiane 2025
  const INCENTIVO_GSE  = 0.10   // €/kWh — incentivo energia immessa in rete
  const COSTO_KWP      = 1900   // €/kWp — media mercato Italia 2025
  const DETRAZIONE_PCT = 0.50   // Bonus Ristrutturazioni 50% in 10 anni

  // Proiezione cumulata con degrado pannelli 0,5%/anno
  const proiezioneRisparmio = (risparmioAnnuo, anni) => {
    let totale = 0
    for (let i = 0; i < anni; i++) totale += risparmioAnnuo * Math.pow(0.995, i)
    return Math.round(totale)
  }

  const gestisciCalcolo = useCallback(async (dati) => {
    setCaricamento(true)
    setErrore(null)
    setDatiCantiere(dati)

    try {
      const numeroPannelli = Math.floor((dati.superficie * 0.65) / 1.7)
      if (numeroPannelli < 1) throw new Error('Superficie troppo piccola — servono almeno 3 m²')

      const kWp = (numeroPannelli * dati.potenzaPannello) / 1000

      // In dev usa il proxy Vite (aggira CORS); in prod serve un backend proxy
      const pvgisEndpoint = import.meta.env.DEV
        ? `${window.location.origin}/api/pvgis/PVcalc`
        : 'https://re.jrc.ec.europa.eu/api/v5_3/PVcalc'

      const url = new URL(pvgisEndpoint)
      url.searchParams.set('lat',           dati.lat)
      url.searchParams.set('lon',           dati.lon)
      url.searchParams.set('peakpower',     kWp.toFixed(3))
      url.searchParams.set('loss',          '20')          // perdite reali di sistema
      url.searchParams.set('angle',         dati.inclinazione)
      url.searchParams.set('aspect',        dati.aspect)
      url.searchParams.set('mountingplace', 'building')    // impianto su edificio
      url.searchParams.set('pvtechchoice',  'crystSi')     // silicio cristallino
      url.searchParams.set('outputformat',  'json')

      const res = await fetch(url.toString())
      if (!res.ok) {
        const msg = await res.text().catch(() => `HTTP ${res.status}`)
        throw new Error(`PVGIS: ${msg}`)
      }

      const pvData = await res.json()
      if (!pvData?.outputs?.totals) throw new Error('Risposta PVGIS non valida — controlla le coordinate')

      const kWhAnnui    = pvData.outputs.totals.fixed.E_y
      const datiMensili = pvData.outputs.monthly.fixed.map((m) => m.E_m)

      // ── Calcoli autoconsumo ────────────────────────────────────────────
      const autoconsumoPct   = AUTOCONSUMO_PER_UTENZA[dati.tipoUtenza] ?? AUTOCONSUMO_PER_UTENZA.domestico
      const quotaAutoconsumo = kWhAnnui * autoconsumoPct
      const quotaImmessa     = kWhAnnui * (1 - autoconsumoPct)
      const risparmioAnnuo   = Math.round(quotaAutoconsumo * PREZZO_ENERGIA + quotaImmessa * INCENTIVO_GSE)

      // ── Calcoli economici ──────────────────────────────────────────────
      const co2Risparmiata = Math.round(kWhAnnui * 0.233)
      const costoLordo     = Math.round(kWp * COSTO_KWP)
      const detrazione     = Math.round(costoLordo * DETRAZIONE_PCT)
      const costoNetto     = costoLordo - detrazione
      const payback        = (costoNetto / risparmioAnnuo).toFixed(1)

      // ── Proiezioni cumulate (con degrado 0,5%/anno) ───────────────────
      const risparmioY10 = proiezioneRisparmio(risparmioAnnuo, 10)
      const risparmioY25 = proiezioneRisparmio(risparmioAnnuo, 25)

      setRisultati({
        numeroPannelli,
        kWp:           parseFloat(kWp.toFixed(2)),
        kWhAnnui:      Math.round(kWhAnnui),
        co2Risparmiata,
        datiMensili,
        tipoUtenza:    dati.tipoUtenza,
        autoconsumoPct,
        risparmioAnnuo,
        costoLordo,
        detrazione,
        costoNetto,
        payback,
        risparmioY10,
        risparmioY25,
      })
    } catch (err) {
      setErrore(err.message)
    } finally {
      setCaricamento(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const scaricaPDF = useCallback(() => {
    if (risultati && datiCantiere) generaPDF(datiCantiere, risultati)
  }, [risultati, datiCantiere])

  const numeroPannelli3D = risultati?.numeroPannelli ?? 12
  const angolo3D = datiCantiere
    ? (datiCantiere.inclinazione * Math.PI) / 180
    : INCLINAZIONE_DEFAULT

  const mostraGrafico = !!risultati?.datiMensili

  return (
    <div className="flex" style={{ height: 'calc(100vh - 64px)' }}>
      {debugOverlay}

      {/* ── Sidebar sinistra ── */}
      <aside className="w-72 shrink-0 border-r border-gray-100 bg-white overflow-y-auto flex flex-col">
        <FormCantiere
          onCalcola={gestisciCalcolo}
          caricamento={caricamento}
          superficieEsterna={superficieDaMappa}
        />
      </aside>

      {/* ── Contenuto principale ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Barra statistiche */}
        <CalcoloImpianto
          risultati={risultati}
          caricamento={caricamento}
          errore={errore}
          onScaricaPDF={scaricaPDF}
        />

        {/* ── Tab switcher ── */}
        <div className="flex border-b border-gray-100 bg-white shrink-0">
          {[
            { id: 'mappa', label: 'Mappa Satellite', icona: Map },
            { id: '3d',    label: 'Vista 3D',        icona: Box },
          ].map(({ id, label, icona: Icona }) => (
            <button
              key={id}
              onClick={() => cambiaTab(id)}
              className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                tabAttivo === id
                  ? 'border-indigo-600 text-indigo-600 bg-indigo-50/40'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icona size={14} />
              {label}
            </button>
          ))}
        </div>

        {/* ─────────────────────────────────────────────────────────────────
             Layout mappa / 3D:
             - Mappa: sempre montata (preserva lo stato poligono), CSS hide/show
             - Canvas 3D: montaggio condizionale → always visible on mount → no 0×0
             ───────────────────────────────────────────────────────────────── */}

        {/* Mappa satellite — sempre montata, nascosta con display:none quando inattiva */}
        <div className={`relative flex-1 min-h-0 ${tabAttivo !== 'mappa' ? 'hidden' : ''}`}>
          <MappaSatellite
            lat={datiCantiere?.lat}
            lon={datiCantiere?.lon}
            onSuperficieCalcolata={(area) => { if (area !== null) setSuperficieDaMappa(area) }}
            attivo={tabAttivo === 'mappa'}
          />
        </div>

        {/* Canvas 3D — montato solo quando tab=3D, smontato al cambio tab
             La scena Three.js è stateless (sempre uguale), remount istantaneo */}
        {tabAttivo === '3d' && (
          <div className="relative flex-1 min-h-0">
            {caricamento && <OverlayLoading />}
            <Canvas camera={{ position: [10, 7, 12], fov: 42 }} shadows dpr={[1, 2]}>
              <Scena numeroPannelli={numeroPannelli3D} angolo={angolo3D} />
            </Canvas>

            {/* Legenda */}
            <div className="absolute bottom-3 right-3 bg-white/85 backdrop-blur-sm rounded-xl px-3 py-2 text-xs text-gray-500 shadow-sm border border-white/70 pointer-events-none">
              <div className="flex items-center gap-2 mb-1">
                <span className="w-3 h-3 rounded-sm bg-[#3a3a3a] inline-block" /> Tetto antracite
              </div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-3 h-3 rounded-sm bg-[#0d1b4b] inline-block" /> Pannello solare
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm bg-[#b8b8b8] inline-block" /> Cornice metallica
              </div>
            </div>

            {/* Badge pannelli */}
            <div className="absolute top-3 left-3 bg-indigo-600/90 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow pointer-events-none">
              {numeroPannelli3D} pannelli
              {risultati && numeroPannelli3D < risultati.numeroPannelli && (
                <span className="ml-1 text-indigo-200">(max visibili {MAX_COLS * MAX_ROWS})</span>
              )}
            </div>
          </div>
        )}

        {/* Grafico mensile */}
        {mostraGrafico && (
          <GraficoMensile datiMensili={risultati.datiMensili} />
        )}
      </div>
    </div>
  )
}
