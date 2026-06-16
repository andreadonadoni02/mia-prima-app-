import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell, ReferenceLine,
} from 'recharts'

const MESI = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic']

// Colore graduato: inverno→viola, primavera/autunno→indigo, estate→ambra
const colorePerMese = (mese) => {
  if (mese <= 1 || mese >= 11) return '#818cf8' // dic–gen: indigo chiaro
  if (mese <= 3 || mese >= 9) return '#6366f1'  // feb–mar / ott–nov: indigo
  if (mese <= 4 || mese >= 8) return '#f59e0b'  // apr / ago–set: ambra
  return '#f97316'                               // mag–lug: arancione estate
}

function TooltipPersonalizzato({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-gray-700 mb-1">{label}</p>
      <p className="text-indigo-600 font-bold">{payload[0].value.toLocaleString('it-IT')} kWh</p>
    </div>
  )
}

export default function GraficoMensile({ datiMensili }) {
  const media = Math.round(datiMensili.reduce((s, v) => s + v, 0) / 12)

  const dati = datiMensili.map((valore, i) => ({
    mese: MESI[i],
    kWh: Math.round(valore),
    indice: i,
  }))

  return (
    <div className="border-t border-gray-100 bg-white px-4 pt-3 pb-2" style={{ height: 200 }}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-gray-700">Produzione mensile stimata</h3>
        <span className="text-[10px] text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">
          Media mensile: {media.toLocaleString('it-IT')} kWh
        </span>
      </div>

      <ResponsiveContainer width="100%" height={145}>
        <BarChart data={dati} margin={{ top: 4, right: 8, left: -10, bottom: 0 }} barSize={22}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
          <XAxis
            dataKey="mese"
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#9ca3af' }}
            axisLine={false}
            tickLine={false}
            unit=" kWh"
            width={62}
          />
          <Tooltip content={<TooltipPersonalizzato />} cursor={{ fill: '#f5f5f5', radius: 4 }} />
          <ReferenceLine
            y={media}
            stroke="#6366f1"
            strokeDasharray="4 3"
            strokeWidth={1.5}
            label={{ value: 'media', position: 'insideTopRight', fontSize: 9, fill: '#6366f1' }}
          />
          <Bar dataKey="kWh" radius={[4, 4, 0, 0]}>
            {dati.map((d) => (
              <Cell key={d.mese} fill={colorePerMese(d.indice)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
