import { useState, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { MapPin, Loader2, CheckCircle2, AlertCircle, Zap } from 'lucide-react'

export const ORIENTAMENTI = [
  { label: 'Sud',       valore: 'sud',       aspect: 0   },
  { label: 'Sud-Est',   valore: 'sud-est',   aspect: -45 },
  { label: 'Sud-Ovest', valore: 'sud-ovest', aspect: 45  },
  { label: 'Est',       valore: 'est',       aspect: -90 },
  { label: 'Ovest',     valore: 'ovest',     aspect: 90  },
]

function Sezione({ icona: Icona, titolo, children }) {
  return (
    <div>
      <div className="flex items-center gap-2 px-4 py-2.5 bg-gray-50 border-y border-gray-100">
        <Icona size={13} className="text-gray-400" />
        <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider">
          {titolo}
        </span>
      </div>
      <div className="px-4 py-4 space-y-3">{children}</div>
    </div>
  )
}

function Campo({ label, errore, children }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1.5">{label}</label>
      {children}
      {errore && (
        <p className="text-xs text-rose-500 mt-1 flex items-center gap-1">
          <AlertCircle size={11} /> {errore.message}
        </p>
      )}
    </div>
  )
}

const classiInput = (hasError) =>
  `w-full px-3 py-2 text-sm rounded-lg border outline-none transition-colors ${
    hasError
      ? 'border-rose-300 bg-rose-50 focus:border-rose-400 focus:ring-2 focus:ring-rose-100'
      : 'border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100'
  }`

export default function FormCantiere({ onCalcola, caricamento, superficieEsterna }) {
  const [geocoding, setGeocoding] = useState(false)
  const [geocodingStato, setGeocodingStato] = useState(null) // 'ok' | 'errore'
  const timerGeocoding = useRef(null)

  // Aggiorna il campo superficie quando la mappa calcola un'area
  useEffect(() => {
    if (superficieEsterna != null) {
      setValue('superficie', superficieEsterna)
    }
  }, [superficieEsterna, setValue])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      inclinazione: 30,
      potenzaPannello: 400,
      orientamento: 'sud',
      paese: 'Italia',
      tipoUtenza: 'domestico',
    },
  })

  const [via, citta, paese] = watch(['via', 'citta', 'paese'])

  const geocodifica = async (testo) => {
    setGeocoding(true)
    setGeocodingStato(null)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(testo)}&format=json&limit=1&addressdetails=1`,
        { headers: { 'Accept-Language': 'it' } }
      )
      const data = await res.json()
      if (data.length > 0) {
        setValue('lat', parseFloat(data[0].lat).toFixed(5), { shouldValidate: true })
        setValue('lon', parseFloat(data[0].lon).toFixed(5), { shouldValidate: true })
        setGeocodingStato('ok')
      } else {
        setGeocodingStato('errore')
      }
    } catch {
      setGeocodingStato('errore')
    } finally {
      setGeocoding(false)
    }
  }

  // Geocoding automatico con debounce 700ms sui campi indirizzo combinati
  useEffect(() => {
    const query = [via, citta, paese].filter(Boolean).join(', ').trim()
    if (!query || query.length < 5) {
      setGeocodingStato(null)
      return
    }
    clearTimeout(timerGeocoding.current)
    timerGeocoding.current = setTimeout(() => geocodifica(query), 700)
    return () => clearTimeout(timerGeocoding.current)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [via, citta, paese])

  const onSubmit = (dati) => {
    const aspect = ORIENTAMENTI.find((o) => o.valore === dati.orientamento)?.aspect ?? 0
    const indirizzoCompleto = [dati.via, dati.citta, dati.paese].filter(Boolean).join(', ')
    onCalcola({
      ...dati,
      indirizzo: indirizzoCompleto,
      lat: parseFloat(dati.lat),
      lon: parseFloat(dati.lon),
      superficie: parseFloat(dati.superficie),
      inclinazione: parseFloat(dati.inclinazione),
      potenzaPannello: parseFloat(dati.potenzaPannello),
      aspect,
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col h-full">
      {/* Header sidebar */}
      <div className="px-4 py-4 border-b border-gray-100">
        <h2 className="text-sm font-bold text-gray-900">Configurazione impianto</h2>
        <p className="text-xs text-gray-400 mt-0.5">Dati cantiere per calcolo PVGIS</p>
      </div>

      {/* Sezione cantiere */}
      <Sezione icona={MapPin} titolo="Cantiere">
        {/* Via e numero civico */}
        <Campo label="Via e numero civico" errore={errors.via}>
          <input
            type="text"
            placeholder="es. Via Roma 14"
            {...register('via', { required: 'Campo obbligatorio' })}
            className={classiInput(!!errors.via)}
          />
        </Campo>

        {/* Città e paese affiancati */}
        <div className="grid grid-cols-2 gap-2">
          <Campo label="Città" errore={errors.citta}>
            <input
              type="text"
              placeholder="es. Milano"
              {...register('citta', { required: 'Obbligatoria' })}
              className={classiInput(!!errors.citta)}
            />
          </Campo>
          <Campo label="Paese" errore={null}>
            <input
              type="text"
              placeholder="Italia"
              {...register('paese')}
              className={classiInput(false)}
            />
          </Campo>
        </div>

        {/* Feedback geocoding */}
        <div className="flex items-center gap-2 min-h-[18px]">
          {geocoding && (
            <p className="text-xs text-indigo-500 flex items-center gap-1">
              <Loader2 size={11} className="animate-spin" /> Ricerca coordinate…
            </p>
          )}
          {!geocoding && geocodingStato === 'ok' && (
            <p className="text-xs text-emerald-600 flex items-center gap-1">
              <CheckCircle2 size={11} /> Posizione trovata automaticamente
            </p>
          )}
          {!geocoding && geocodingStato === 'errore' && (
            <p className="text-xs text-rose-500 flex items-center gap-1">
              <AlertCircle size={11} /> Non trovato — verifica o inserisci le coordinate manualmente
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Campo label="Latitudine" errore={errors.lat}>
            <input
              type="number"
              step="0.00001"
              placeholder="45.46427"
              {...register('lat', {
                required: 'Obbligatoria',
                min: { value: -90, message: 'Non valida' },
                max: { value: 90, message: 'Non valida' },
              })}
              className={`${classiInput(!!errors.lat)} ${geocodingStato === 'ok' ? 'bg-emerald-50 border-emerald-200' : ''}`}
            />
          </Campo>
          <Campo label="Longitudine" errore={errors.lon}>
            <input
              type="number"
              step="0.00001"
              placeholder="9.18951"
              {...register('lon', {
                required: 'Obbligatoria',
                min: { value: -180, message: 'Non valida' },
                max: { value: 180, message: 'Non valida' },
              })}
              className={`${classiInput(!!errors.lon)} ${geocodingStato === 'ok' ? 'bg-emerald-50 border-emerald-200' : ''}`}
            />
          </Campo>
        </div>
      </Sezione>

      {/* Sezione tetto */}
      <Sezione icona={MapPin} titolo="Tetto">
        <Campo label="Superficie tetto (m²)" errore={errors.superficie}>
          <input
            type="number"
            min="5"
            step="1"
            placeholder="es. 60"
            {...register('superficie', {
              required: 'Campo obbligatorio',
              min: { value: 5, message: 'Almeno 5 m²' },
            })}
            className={classiInput(!!errors.superficie)}
          />
        </Campo>

        <div className="grid grid-cols-2 gap-2">
          <Campo label="Inclinazione (°)" errore={errors.inclinazione}>
            <input
              type="number"
              min="0"
              max="90"
              step="1"
              {...register('inclinazione', {
                required: 'Obbligatorio',
                min: { value: 0, message: '0–90°' },
                max: { value: 90, message: '0–90°' },
              })}
              className={classiInput(!!errors.inclinazione)}
            />
          </Campo>

          <Campo label="Orientamento" errore={errors.orientamento}>
            <select
              {...register('orientamento', { required: 'Obbligatorio' })}
              className={classiInput(!!errors.orientamento)}
            >
              {ORIENTAMENTI.map((o) => (
                <option key={o.valore} value={o.valore}>{o.label}</option>
              ))}
            </select>
          </Campo>
        </div>
      </Sezione>

      {/* Sezione pannelli */}
      <Sezione icona={Zap} titolo="Pannelli">
        <Campo label="Potenza singolo pannello (Wp)" errore={errors.potenzaPannello}>
          <input
            type="number"
            min="100"
            max="800"
            step="5"
            {...register('potenzaPannello', {
              required: 'Obbligatorio',
              min: { value: 100, message: 'Min 100 Wp' },
            })}
            className={classiInput(!!errors.potenzaPannello)}
          />
        </Campo>

        <Campo label="Tipo utenza" errore={null}>
          <select
            {...register('tipoUtenza')}
            className={classiInput(false)}
          >
            <option value="domestico">🏠 Domestico — autoconsumo 30%</option>
            <option value="commerciale">🏢 Commerciale — autoconsumo 60%</option>
            <option value="industriale">🏭 Industriale — autoconsumo 80%</option>
          </select>
        </Campo>

        <div className="p-3 bg-indigo-50 rounded-lg text-xs text-indigo-700 border border-indigo-100">
          <strong>Formula:</strong> Pannelli = floor(superficie × 0.65 / 1.7 m²)
        </div>
      </Sezione>

      {/* Spacer + bottone */}
      <div className="flex-1" />
      <div className="px-4 py-4 border-t border-gray-100">
        <button
          type="submit"
          disabled={caricamento}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white text-sm font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
        >
          {caricamento ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Calcolo in corso…
            </>
          ) : (
            <>
              <Zap size={16} />
              Calcola impianto
            </>
          )}
        </button>
        <p className="text-center text-[10px] text-gray-400 mt-2">
          Dati meteo reali da PVGIS · JRC Europa
        </p>
      </div>
    </form>
  )
}
