import {
  Loader2, AlertCircle, LayoutGrid, Zap, Sun, Leaf, Clock,
  FileDown, Receipt, BadgePercent, Wallet, TrendingUp, Home,
} from 'lucide-react'

// ── Card singola metrica ───────────────────────────────────────────────────
const COLORI = {
  indigo:  { sfondo: 'bg-indigo-50',  testo: 'text-indigo-600',  bordo: 'border-indigo-100'  },
  amber:   { sfondo: 'bg-amber-50',   testo: 'text-amber-600',   bordo: 'border-amber-100'   },
  green:   { sfondo: 'bg-green-50',   testo: 'text-green-600',   bordo: 'border-green-100'   },
  emerald: { sfondo: 'bg-emerald-50', testo: 'text-emerald-600', bordo: 'border-emerald-100' },
  teal:    { sfondo: 'bg-teal-50',    testo: 'text-teal-600',    bordo: 'border-teal-100'    },
  violet:  { sfondo: 'bg-violet-50',  testo: 'text-violet-600',  bordo: 'border-violet-100'  },
  rose:    { sfondo: 'bg-rose-50',    testo: 'text-rose-600',    bordo: 'border-rose-100'    },
  sky:     { sfondo: 'bg-sky-50',     testo: 'text-sky-600',     bordo: 'border-sky-100'     },
  slate:   { sfondo: 'bg-slate-50',   testo: 'text-slate-500',   bordo: 'border-slate-100'   },
}

function CardMetrica({ icona: Icona, etichetta, valore, unita, colore, caricamento }) {
  const c = COLORI[colore] ?? COLORI.indigo
  return (
    <div className="flex items-center gap-2.5 bg-white border border-gray-100 rounded-xl px-3 py-2.5 shadow-sm min-w-0">
      <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center border ${c.sfondo} ${c.bordo}`}>
        <Icona size={14} className={c.testo} />
      </div>
      <div className="min-w-0">
        <p className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider truncate leading-tight">
          {etichetta}
        </p>
        {caricamento ? (
          <div className="h-4 w-12 bg-gray-100 animate-pulse rounded mt-0.5" />
        ) : valore !== null ? (
          <p className="text-xs font-bold text-gray-900 leading-snug truncate">
            {valore}
            {unita && <span className="text-[10px] font-normal text-gray-400 ml-0.5">{unita}</span>}
          </p>
        ) : (
          <p className="text-xs font-bold text-gray-200">—</p>
        )}
      </div>
    </div>
  )
}

// ── Separatore con etichetta sezione ──────────────────────────────────────
function SeparatoreSezione({ label }) {
  return (
    <div className="flex items-center gap-1.5 self-center">
      <div className="w-px h-6 bg-gray-200" />
      <span className="text-[9px] font-bold text-gray-300 uppercase tracking-widest rotate-0 whitespace-nowrap">
        {label}
      </span>
    </div>
  )
}

// ── Componente principale ──────────────────────────────────────────────────
export default function CalcoloImpianto({ risultati, caricamento, errore, onScaricaPDF }) {
  const fmt = (n) => n?.toLocaleString('it-IT') ?? '—'
  const eur = (n) => n !== null && n !== undefined ? `€ ${n.toLocaleString('it-IT')}` : null

  const r = risultati

  const cardImpianto = [
    { icona: LayoutGrid, etichetta: 'Pannelli',         valore: r ? r.numeroPannelli : null,         unita: 'pz',       colore: 'indigo'  },
    { icona: Zap,        etichetta: 'Potenza impianto', valore: r ? r.kWp : null,                    unita: 'kWp',      colore: 'amber'   },
    { icona: Sun,        etichetta: 'Produzione annua', valore: r ? fmt(r.kWhAnnui) : null,           unita: 'kWh/anno', colore: 'green'   },
    { icona: Home,       etichetta: 'Autoconsumo',      valore: r ? `${Math.round(r.autoconsumoPct * 100)}%` : null, unita: '', colore: 'sky' },
    { icona: Leaf,       etichetta: 'CO₂ risparmiata',  valore: r ? fmt(r.co2Risparmiata) : null,    unita: 'kg/anno',  colore: 'teal'    },
  ]

  const cardEconomici = [
    { icona: Receipt,      etichetta: 'Costo lordo',        valore: r ? eur(r.costoLordo)   : null, unita: '', colore: 'slate'   },
    { icona: BadgePercent, etichetta: 'Detrazione 50%',     valore: r ? eur(r.detrazione)   : null, unita: '', colore: 'emerald' },
    { icona: Wallet,       etichetta: 'Costo netto',        valore: r ? eur(r.costoNetto)   : null, unita: '', colore: 'violet'  },
    { icona: TrendingUp,   etichetta: 'Risparmio anno 1',   valore: r ? eur(r.risparmioAnnuo)  : null, unita: '', colore: 'green'   },
    { icona: TrendingUp,   etichetta: 'Risparmio 10 anni',  valore: r ? eur(r.risparmioY10) : null, unita: '', colore: 'emerald' },
    { icona: TrendingUp,   etichetta: 'Risparmio 25 anni',  valore: r ? eur(r.risparmioY25) : null, unita: '', colore: 'teal'    },
    { icona: Clock,        etichetta: 'Payback netto',      valore: r ? r.payback : null,           unita: 'anni', colore: 'rose' },
  ]

  return (
    <div className="border-b border-gray-100 bg-gray-50 px-4 py-3 shrink-0">

      {/* Banner errore */}
      {errore && (
        <div className="flex items-center gap-2 text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 mb-3">
          <AlertCircle size={13} className="shrink-0" />
          <span className="font-medium">Errore PVGIS:</span> {errore}
        </div>
      )}

      {/* Riga card */}
      <div className="flex items-center gap-2 flex-wrap">

        {/* Sezione impianto */}
        {cardImpianto.map((m) => (
          <CardMetrica key={m.etichetta} {...m} caricamento={caricamento} />
        ))}

        <SeparatoreSezione label="Analisi economica" />

        {/* Sezione economica */}
        {cardEconomici.map((m) => (
          <CardMetrica key={m.etichetta} {...m} caricamento={caricamento} />
        ))}

        {/* Spinner mentre carica e non ci sono ancora risultati */}
        {caricamento && !risultati && (
          <div className="flex items-center gap-2 text-xs text-indigo-600 ml-1">
            <Loader2 size={13} className="animate-spin" />
            Interrogazione PVGIS…
          </div>
        )}

        {/* Bottone PDF */}
        {risultati && (
          <button
            onClick={onScaricaPDF}
            className="flex items-center gap-1.5 px-3 py-2.5 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 transition-colors shadow-sm ml-auto shrink-0"
          >
            <FileDown size={13} />
            Report PDF
          </button>
        )}
      </div>

      {/* Disclaimer */}
      {risultati && (
        <p className="mt-2.5 text-[10px] text-gray-400 leading-relaxed border-t border-gray-100 pt-2">
          ⚠️ I dati sono calcolati su medie storiche PVGIS-ERA5 JRC Europa. I valori reali possono variare del ±15% in base alle condizioni locali.
          Si raccomanda una perizia tecnica certificata per progetti definitivi.
          Calcolo economico: prezzo energia €0,28/kWh, incentivo GSE €0,10/kWh, costo impianto €1.900/kWp, detrazione fiscale 50% L.96/2023, degrado pannelli 0,5%/anno.
        </p>
      )}
    </div>
  )
}
