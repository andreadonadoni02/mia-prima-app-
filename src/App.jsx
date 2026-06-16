import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Clienti from './pages/Clienti'
import TettoFotovoltaico from './pages/TettoFotovoltaico'

function PaginaInCostruzione({ nome }) {
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <span className="text-2xl">🚧</span>
        </div>
        <h1 className="text-xl font-bold text-gray-900">{nome}</h1>
        <p className="text-sm text-gray-400 mt-1">Pagina in costruzione</p>
      </div>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"        element={<Dashboard />} />
        <Route path="/clienti" element={<Clienti />} />
        <Route path="/tetto"   element={<TettoFotovoltaico />} />
        <Route path="/ordini"  element={<PaginaInCostruzione nome="Ordini" />} />
        <Route path="/fatture" element={<PaginaInCostruzione nome="Fatture" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
