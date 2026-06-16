export default function MetricCard({ titolo, valore, sottotitolo, icona, coloreAccento, tendenza }) {
  const colorMap = {
    indigo: {
      sfondo: 'bg-indigo-50',
      testo: 'text-indigo-600',
      bordo: 'border-indigo-100',
    },
    verde: {
      sfondo: 'bg-emerald-50',
      testo: 'text-emerald-600',
      bordo: 'border-emerald-100',
    },
    arancione: {
      sfondo: 'bg-amber-50',
      testo: 'text-amber-600',
      bordo: 'border-amber-100',
    },
    rosso: {
      sfondo: 'bg-rose-50',
      testo: 'text-rose-600',
      bordo: 'border-rose-100',
    },
  }

  const colori = colorMap[coloreAccento] || colorMap.indigo

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{titolo}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{valore}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colori.sfondo} ${colori.bordo} border`}>
          <span className={`text-xl ${colori.testo}`}>{icona}</span>
        </div>
      </div>

      {(sottotitolo || tendenza !== undefined) && (
        <div className="flex items-center gap-2 pt-1 border-t border-gray-50">
          {tendenza !== undefined && (
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              tendenza >= 0
                ? 'bg-emerald-50 text-emerald-600'
                : 'bg-rose-50 text-rose-600'
            }`}>
              {tendenza >= 0 ? '▲' : '▼'} {Math.abs(tendenza)}%
            </span>
          )}
          {sottotitolo && (
            <span className="text-xs text-gray-400">{sottotitolo}</span>
          )}
        </div>
      )}
    </div>
  )
}
