import { useState } from 'react'
import { NavLink } from 'react-router-dom'

const vociMenu = [
  { etichetta: 'Dashboard', percorso: '/' },
  { etichetta: 'Clienti',   percorso: '/clienti' },
  { etichetta: 'Tetto 3D',  percorso: '/tetto' },
  { etichetta: 'Ordini',    percorso: '/ordini' },
  { etichetta: 'Fatture',   percorso: '/fatture' },
]

const classiLink = ({ isActive }) =>
  `px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
  }`

const classiLinkMobile = ({ isActive }) =>
  `w-full text-left px-3 py-2 mt-1 rounded-lg text-sm font-medium transition-colors ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-gray-600 hover:bg-gray-100'
  }`

export default function Navbar() {
  const [menuAperto, setMenuAperto] = useState(false)

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">G</span>
            </div>
            <span className="text-gray-900 font-bold text-lg tracking-tight">
              GestionalePro
            </span>
          </NavLink>

          {/* Menu desktop */}
          <div className="hidden md:flex items-center gap-1">
            {vociMenu.map((voce) => (
              <NavLink
                key={voce.percorso}
                to={voce.percorso}
                end={voce.percorso === '/'}
                className={classiLink}
              >
                {voce.etichetta}
              </NavLink>
            ))}
          </div>

          {/* Avatar utente */}
          <div className="hidden md:flex items-center gap-3">
            <span className="text-sm text-gray-600">Mario Rossi</span>
            <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center">
              <span className="text-indigo-700 font-semibold text-sm">MR</span>
            </div>
          </div>

          {/* Pulsante menu mobile */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            onClick={() => setMenuAperto(!menuAperto)}
            aria-label="Apri menu"
          >
            <div className="w-5 h-0.5 bg-current mb-1" />
            <div className="w-5 h-0.5 bg-current mb-1" />
            <div className="w-5 h-0.5 bg-current" />
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      {menuAperto && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4">
          {vociMenu.map((voce) => (
            <NavLink
              key={voce.percorso}
              to={voce.percorso}
              end={voce.percorso === '/'}
              className={classiLinkMobile}
              onClick={() => setMenuAperto(false)}
            >
              {voce.etichetta}
            </NavLink>
          ))}
        </div>
      )}
    </nav>
  )
}
