import { useForm } from 'react-hook-form'
import { X, Loader2, UserPlus } from 'lucide-react'

const campiForm = [
  { name: 'nome',     label: 'Nome',     placeholder: 'Mario',         obbligatorio: true,  colonna: 'metà' },
  { name: 'cognome',  label: 'Cognome',  placeholder: 'Rossi',         obbligatorio: true,  colonna: 'metà' },
  { name: 'email',    label: 'Email',    placeholder: 'mario@mail.it', obbligatorio: false, colonna: 'intera', tipo: 'email' },
  { name: 'telefono', label: 'Telefono', placeholder: '+39 333 000000', obbligatorio: false, colonna: 'metà' },
  { name: 'azienda',  label: 'Azienda',  placeholder: 'Rossi Srl',     obbligatorio: false, colonna: 'metà' },
  { name: 'citta',    label: 'Città',    placeholder: 'Milano',        obbligatorio: false, colonna: 'intera' },
]

export default function ClienteForm({ onSalva, onChiudi, salvando }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm()

  const onSubmit = async (dati) => {
    await onSalva(dati)
    reset()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onChiudi}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-50 rounded-xl flex items-center justify-center">
              <UserPlus size={18} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-gray-900">Nuovo cliente</h2>
              <p className="text-xs text-gray-400">Compila i dati del cliente</p>
            </div>
          </div>
          <button
            onClick={onChiudi}
            className="p-2 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5">
          <div className="grid grid-cols-2 gap-4">
            {campiForm.map((campo) => (
              <div
                key={campo.name}
                className={campo.colonna === 'intera' ? 'col-span-2' : 'col-span-1'}
              >
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {campo.label}
                  {campo.obbligatorio && (
                    <span className="text-rose-500 ml-1">*</span>
                  )}
                </label>
                <input
                  type={campo.tipo ?? 'text'}
                  placeholder={campo.placeholder}
                  {...register(campo.name, {
                    required: campo.obbligatorio ? `${campo.label} è obbligatorio` : false,
                    ...(campo.tipo === 'email' && {
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Inserisci un\'email valida',
                      },
                    }),
                  })}
                  className={`w-full px-3.5 py-2.5 text-sm rounded-xl border transition-colors outline-none
                    ${errors[campo.name]
                      ? 'border-rose-300 bg-rose-50 focus:border-rose-400 focus:ring-2 focus:ring-rose-100'
                      : 'border-gray-200 bg-gray-50 focus:border-indigo-400 focus:bg-white focus:ring-2 focus:ring-indigo-100'
                    }`}
                />
                {errors[campo.name] && (
                  <p className="text-xs text-rose-500 mt-1">
                    {errors[campo.name].message}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Footer azioni */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-5 border-t border-gray-100">
            <button
              type="button"
              onClick={onChiudi}
              className="px-4 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
            >
              {salvando ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Salvataggio…
                </>
              ) : (
                <>
                  <UserPlus size={15} />
                  Salva cliente
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
