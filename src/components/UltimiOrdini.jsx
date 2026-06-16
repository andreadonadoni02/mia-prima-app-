const ordini = [
  { id: '#ORD-2847', cliente: 'Tecnologie Bianchi Srl', data: '14 giu 2026', importo: '€ 4.320,00', stato: 'Completato' },
  { id: '#ORD-2846', cliente: 'Studio Verdi & Associati', data: '13 giu 2026', importo: '€ 1.850,00', stato: 'In attesa' },
  { id: '#ORD-2845', cliente: 'Logistica Ferrari SpA', data: '12 giu 2026', importo: '€ 9.100,00', stato: 'Completato' },
  { id: '#ORD-2844', cliente: 'Costruzioni Romano Group', data: '11 giu 2026', importo: '€ 2.640,00', stato: 'In lavorazione' },
  { id: '#ORD-2843', cliente: 'Alimentari De Luca & Figli', data: '10 giu 2026', importo: '€ 780,00', stato: 'In attesa' },
]

const badgeStato = {
  'Completato': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  'In attesa': 'bg-amber-50 text-amber-700 border border-amber-200',
  'In lavorazione': 'bg-blue-50 text-blue-700 border border-blue-200',
}

export default function UltimiOrdini() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-6 py-5 flex items-center justify-between border-b border-gray-100">
        <div>
          <h2 className="text-base font-semibold text-gray-900">Ultimi ordini</h2>
          <p className="text-sm text-gray-400 mt-0.5">I 5 ordini più recenti</p>
        </div>
        <button className="text-sm font-medium text-indigo-600 hover:text-indigo-800 transition-colors">
          Vedi tutti →
        </button>
      </div>

      {/* Tabella desktop */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left">
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Ordine</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Cliente</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Data</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Importo</th>
              <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Stato</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {ordini.map((ordine) => (
              <tr key={ordine.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-mono font-medium text-gray-700">
                  {ordine.id}
                </td>
                <td className="px-6 py-4 text-gray-800 font-medium max-w-[200px] truncate">
                  {ordine.cliente}
                </td>
                <td className="px-6 py-4 text-gray-500 hidden sm:table-cell">
                  {ordine.data}
                </td>
                <td className="px-6 py-4 font-semibold text-gray-900">
                  {ordine.importo}
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeStato[ordine.stato]}`}>
                    {ordine.stato}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
