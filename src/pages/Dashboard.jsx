import MetricCard from '../components/MetricCard'
import UltimiOrdini from '../components/UltimiOrdini'

const metriche = [
  {
    titolo: 'Clienti totali',
    valore: '1.284',
    sottotitolo: 'rispetto al mese scorso',
    icona: '👥',
    coloreAccento: 'indigo',
    tendenza: 12,
  },
  {
    titolo: 'Ordini del mese',
    valore: '348',
    sottotitolo: 'rispetto al mese scorso',
    icona: '📦',
    coloreAccento: 'verde',
    tendenza: 8,
  },
  {
    titolo: 'Fatturato',
    valore: '€ 94.210',
    sottotitolo: 'rispetto al mese scorso',
    icona: '💰',
    coloreAccento: 'arancione',
    tendenza: -3,
  },
  {
    titolo: 'Ordini in attesa',
    valore: '27',
    sottotitolo: 'da evadere',
    icona: '⏳',
    coloreAccento: 'rosso',
    tendenza: undefined,
  },
]

export default function Dashboard() {
  const oggi = new Date().toLocaleDateString('it-IT', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Intestazione pagina */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1 capitalize">{oggi}</p>
        </div>

        {/* Griglia metriche */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          {metriche.map((metrica) => (
            <MetricCard key={metrica.titolo} {...metrica} />
          ))}
        </div>

        {/* Tabella ultimi ordini */}
        <UltimiOrdini />
      </div>
    </main>
  )
}
