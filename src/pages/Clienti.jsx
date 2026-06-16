import { useState, useEffect, useRef } from 'react'
import { Search, UserPlus, Loader2, AlertCircle, Users, Trash2, CheckCircle2 } from 'lucide-react'
import { useClienti } from '../hooks/useClienti'
import ClienteForm from '../components/features/ClienteForm'

function BannerNotifica({ tipo, messaggio, onChiudi }) {
  useEffect(() => {
    const timer = setTimeout(onChiudi, 3500)
    return () => clearTimeout(timer)
  }, [onChiudi])

  const stili = {
    successo: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    errore:   'bg-rose-50 border-rose-200 text-rose-800',
  }

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium mb-6 ${stili[tipo]}`}>
      {tipo === 'successo'
        ? <CheckCircle2 size={16} className="shrink-0" />
        : <AlertCircle size={16} className="shrink-0" />
      }
      {messaggio}
    </div>
  )
}

function RigaCliente({ cliente, onElimina }) {
  const iniziali = `${cliente.nome?.[0] ?? ''}${cliente.cognome?.[0] ?? ''}`.toUpperCase()

  return (
    <tr className="hover:bg-gray-50 transition-colors group">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
            <span className="text-xs font-semibold text-indigo-700">{iniziali}</span>
          </div>
          <div>
            <p className="font-medium text-gray-900 text-sm">
              {cliente.nome} {cliente.cognome}
            </p>
            {cliente.azienda && (
              <p className="text-xs text-gray-400">{cliente.azienda}</p>
            )}
          </div>
        </div>
      </td>
      <td className="px-6 py-4 text-sm text-gray-600 hidden sm:table-cell">
        {cliente.email ?? <span className="text-gray-300">—</span>}
      </td>
      <td className="px-6 py-4 text-sm text-gray-600 hidden md:table-cell">
        {cliente.telefono ?? <span className="text-gray-300">—</span>}
      </td>
      <td className="px-6 py-4 text-sm text-gray-600 hidden lg:table-cell">
        {cliente.citta ?? <span className="text-gray-300">—</span>}
      </td>
      <td className="px-6 py-4 text-right">
        <button
          onClick={() => onElimina(cliente.id)}
          className="p-2 rounded-lg text-gray-300 hover:text-rose-500 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition-all"
          title="Elimina cliente"
        >
          <Trash2 size={15} />
        </button>
      </td>
    </tr>
  )
}

export default function Clienti() {
  const { clienti, caricamento, errore, fetchClienti, aggiungiCliente, eliminaCliente } = useClienti()
  const [ricerca, setRicerca] = useState('')
  const [formAperto, setFormAperto] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [notifica, setNotifica] = useState(null)
  const timerRicerca = useRef(null)

  const gestisciRicerca = (valore) => {
    setRicerca(valore)
    clearTimeout(timerRicerca.current)
    timerRicerca.current = setTimeout(() => fetchClienti(valore), 350)
  }

  const gestisciSalvataggio = async (dati) => {
    setSalvando(true)
    try {
      await aggiungiCliente(dati)
      setFormAperto(false)
      setNotifica({ tipo: 'successo', messaggio: `Cliente ${dati.nome} ${dati.cognome} aggiunto con successo!` })
    } catch (err) {
      setNotifica({ tipo: 'errore', messaggio: `Errore: ${err.message}` })
    } finally {
      setSalvando(false)
    }
  }

  const gestisciElimina = async (id) => {
    if (!window.confirm('Eliminare questo cliente?')) return
    try {
      await eliminaCliente(id)
      setNotifica({ tipo: 'successo', messaggio: 'Cliente eliminato.' })
    } catch (err) {
      setNotifica({ tipo: 'errore', messaggio: `Errore: ${err.message}` })
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Intestazione */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Clienti</h1>
            <p className="text-sm text-gray-500 mt-1">
              {caricamento ? 'Caricamento…' : `${clienti.length} client${clienti.length === 1 ? 'e' : 'i'} totali`}
            </p>
          </div>
          <button
            onClick={() => setFormAperto(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-xl hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <UserPlus size={16} />
            Nuovo cliente
          </button>
        </div>

        {/* Notifica */}
        {notifica && (
          <BannerNotifica
            tipo={notifica.tipo}
            messaggio={notifica.messaggio}
            onChiudi={() => setNotifica(null)}
          />
        )}

        {/* Errore fetch */}
        {errore && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-rose-200 bg-rose-50 text-rose-800 text-sm mb-6">
            <AlertCircle size={16} className="shrink-0" />
            Errore nel caricamento: {errore}
          </div>
        )}

        {/* Tabella */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {/* Barra ricerca */}
          <div className="px-6 py-4 border-b border-gray-100">
            <div className="relative max-w-sm">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="text"
                value={ricerca}
                onChange={(e) => gestisciRicerca(e.target.value)}
                placeholder="Cerca per nome, cognome o azienda…"
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 outline-none transition-colors"
              />
            </div>
          </div>

          {/* Stato loading */}
          {caricamento ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
              <Loader2 size={28} className="animate-spin text-indigo-400" />
              <p className="text-sm">Caricamento clienti…</p>
            </div>
          ) : clienti.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-400">
              <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center">
                <Users size={24} className="text-gray-300" />
              </div>
              <p className="text-sm font-medium text-gray-500">
                {ricerca ? 'Nessun risultato trovato' : 'Nessun cliente ancora'}
              </p>
              {!ricerca && (
                <button
                  onClick={() => setFormAperto(true)}
                  className="text-sm text-indigo-600 hover:underline"
                >
                  Aggiungi il primo cliente →
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left">
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Cliente</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden sm:table-cell">Email</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden md:table-cell">Telefono</th>
                    <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider hidden lg:table-cell">Città</th>
                    <th className="px-6 py-3 w-12" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {clienti.map((cliente) => (
                    <RigaCliente
                      key={cliente.id}
                      cliente={cliente}
                      onElimina={gestisciElimina}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal form */}
      {formAperto && (
        <ClienteForm
          onSalva={gestisciSalvataggio}
          onChiudi={() => setFormAperto(false)}
          salvando={salvando}
        />
      )}
    </main>
  )
}
