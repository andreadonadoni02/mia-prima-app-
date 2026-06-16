import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, ContactShadows, Text } from '@react-three/drei'
import { Sun, Zap, LayoutGrid, Info } from 'lucide-react'

// ─── Configurazione pannelli ───────────────────────────────────────────────
const CONFIG = {
  pannelloLarghezza: 1.65,
  pannelloProfondita: 0.95,
  gap: 0.12,
  colonne: 4,
  righe: 3,
  potenzaPerPannello: 0.40, // kWp
  inclinazione: Math.PI / 6, // 30°
  tettoLarghezza: 10,
  tettoProfondita: 7.5,
  tettoSpessore: 0.22,
}

const numeroPannelli = CONFIG.colonne * CONFIG.righe
const potenzaTotale = (numeroPannelli * CONFIG.potenzaPerPannello).toFixed(1)

// ─── Singolo pannello solare ───────────────────────────────────────────────
function Pannello({ position }) {
  const fw = CONFIG.pannelloLarghezza
  const fd = CONFIG.pannelloProfondita

  // linee griglia celle (6 colonne × 5 righe visive)
  const lineeV = useMemo(() =>
    Array.from({ length: 5 }, (_, i) => -fw / 2 + (i + 1) * (fw / 6)), [fw])
  const lineeH = useMemo(() =>
    Array.from({ length: 4 }, (_, i) => -fd / 2 + (i + 1) * (fd / 5)), [fd])

  return (
    <group position={position}>
      {/* Cornice metallica argento */}
      <mesh castShadow>
        <boxGeometry args={[fw + 0.08, 0.045, fd + 0.08]} />
        <meshStandardMaterial color="#b8b8b8" metalness={0.92} roughness={0.12} />
      </mesh>

      {/* Superficie blu scuro del pannello */}
      <mesh position={[0, 0.028, 0]} castShadow>
        <boxGeometry args={[fw, 0.025, fd]} />
        <meshStandardMaterial
          color="#0d1b4b"
          metalness={0.45}
          roughness={0.35}
        />
      </mesh>

      {/* Griglia celle — linee verticali */}
      {lineeV.map((x, i) => (
        <mesh key={`v${i}`} position={[x, 0.042, 0]}>
          <boxGeometry args={[0.009, 0.006, fd - 0.02]} />
          <meshStandardMaterial color="#1a3580" metalness={0.2} />
        </mesh>
      ))}

      {/* Griglia celle — linee orizzontali */}
      {lineeH.map((z, i) => (
        <mesh key={`h${i}`} position={[0, 0.042, z]}>
          <boxGeometry args={[fw - 0.02, 0.006, 0.009]} />
          <meshStandardMaterial color="#1a3580" metalness={0.2} />
        </mesh>
      ))}
    </group>
  )
}

// ─── Tetto con pannelli ────────────────────────────────────────────────────
function Tetto() {
  const posizioniPannelli = useMemo(() => {
    const { colonne, righe, pannelloLarghezza, pannelloProfondita, gap, tettoSpessore } = CONFIG
    const offsetX = ((colonne - 1) * (pannelloLarghezza + gap)) / 2
    const offsetZ = ((righe - 1) * (pannelloProfondita + gap)) / 2
    const ySuperficie = tettoSpessore / 2 + 0.025

    return Array.from({ length: righe }, (_, r) =>
      Array.from({ length: colonne }, (_, c) => [
        c * (pannelloLarghezza + gap) - offsetX,
        ySuperficie,
        r * (pannelloProfondita + gap) - offsetZ,
      ])
    ).flat()
  }, [])

  return (
    <group rotation={[-CONFIG.inclinazione, 0, 0]} position={[0, 1.2, 0]}>
      {/* Lastra del tetto */}
      <mesh receiveShadow castShadow>
        <boxGeometry args={[CONFIG.tettoLarghezza, CONFIG.tettoSpessore, CONFIG.tettoProfondita]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.88} metalness={0.08} />
      </mesh>

      {/* Bordo frontale tetto (gronda) */}
      <mesh position={[0, -0.05, CONFIG.tettoProfondita / 2 + 0.06]} castShadow>
        <boxGeometry args={[CONFIG.tettoLarghezza + 0.12, 0.14, 0.12]} />
        <meshStandardMaterial color="#2e2e2e" roughness={0.9} />
      </mesh>

      {/* Bordi laterali tetto */}
      {[-1, 1].map((lato) => (
        <mesh key={lato} position={[lato * (CONFIG.tettoLarghezza / 2 + 0.06), -0.01, 0]} castShadow>
          <boxGeometry args={[0.12, CONFIG.tettoSpessore + 0.1, CONFIG.tettoProfondita + 0.12]} />
          <meshStandardMaterial color="#2e2e2e" roughness={0.9} />
        </mesh>
      ))}

      {/* Pannelli solari */}
      {posizioniPannelli.map((pos, i) => (
        <Pannello key={i} position={pos} />
      ))}
    </group>
  )
}

// ─── Indicatore direzione sole ─────────────────────────────────────────────
function IndicatoreSole() {
  const ref = useRef()
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.intensity = 1.6 + Math.sin(clock.elapsedTime * 0.5) * 0.15
    }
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
      {/* Sfera sole decorativa */}
      <mesh position={[9, 14, 6]}>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial color="#fff176" emissive="#ffcc00" emissiveIntensity={2} />
      </mesh>
    </>
  )
}

// ─── Scena 3D ─────────────────────────────────────────────────────────────
function Scena() {
  return (
    <>
      <color attach="background" args={['#e8ecf0']} />
      <fog attach="fog" args={['#e8ecf0', 30, 60]} />

      {/* Illuminazione ambiente */}
      <ambientLight intensity={0.55} color="#d0e0ff" />

      {/* Luce solare con effetto pulsante */}
      <IndicatoreSole />

      {/* Luce di rimbalzo (fill) */}
      <directionalLight position={[-6, 3, -4]} intensity={0.3} color="#b0c8ff" />

      {/* Tetto con pannelli */}
      <Tetto />

      {/* Ombra a terra */}
      <ContactShadows
        position={[0, -2.8, 0]}
        opacity={0.45}
        scale={22}
        blur={2.5}
        far={6}
        color="#334155"
      />

      {/* Piano terra */}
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

// ─── Card statistica ───────────────────────────────────────────────────────
function StatCard({ icona: Icona, etichetta, valore, colore }) {
  return (
    <div className="flex items-center gap-2.5 bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2.5 shadow-sm border border-white/60">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colore}`}>
        <Icona size={16} className="text-white" />
      </div>
      <div>
        <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider leading-none mb-0.5">
          {etichetta}
        </p>
        <p className="text-sm font-bold text-gray-900 leading-none">{valore}</p>
      </div>
    </div>
  )
}

// ─── Pagina principale ─────────────────────────────────────────────────────
export default function TettoFotovoltaico() {
  return (
    <div className="flex flex-col" style={{ height: 'calc(100vh - 64px)' }}>

      {/* Barra superiore statistiche */}
      <div className="bg-white border-b border-gray-100 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 z-10">
        <div>
          <h1 className="text-base font-bold text-gray-900 leading-none">Tetto Fotovoltaico</h1>
          <p className="text-xs text-gray-400 mt-0.5">Visualizzatore 3D interattivo • Trascina per ruotare, scrolla per zoom</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <StatCard
            icona={LayoutGrid}
            etichetta="Pannelli"
            valore={numeroPannelli}
            colore="bg-indigo-500"
          />
          <StatCard
            icona={Zap}
            etichetta="Potenza stimata"
            valore={`${potenzaTotale} kWp`}
            colore="bg-amber-500"
          />
          <StatCard
            icona={Sun}
            etichetta="Orientamento"
            valore="Sud • 30°"
            colore="bg-orange-400"
          />
          <StatCard
            icona={Info}
            etichetta="Produzione annua est."
            valore={`~${(parseFloat(potenzaTotale) * 1100).toLocaleString('it-IT')} kWh`}
            colore="bg-emerald-500"
          />
        </div>
      </div>

      {/* Canvas 3D */}
      <div className="flex-1 relative">
        <Canvas
          camera={{ position: [10, 7, 12], fov: 42 }}
          shadows
          dpr={[1, 2]}
        >
          <Scena />
        </Canvas>

        {/* Legenda angolo */}
        <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur-sm rounded-xl px-3 py-2 text-xs text-gray-500 shadow-sm border border-white/60">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-3 h-3 rounded-sm bg-[#3a3a3a] inline-block" />
            Tetto antracite
          </div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-3 h-3 rounded-sm bg-[#0d1b4b] inline-block" />
            Pannello solare
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-[#b8b8b8] inline-block" />
            Cornice metallica
          </div>
        </div>
      </div>
    </div>
  )
}
