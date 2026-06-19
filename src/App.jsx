import { HashRouter, Routes, Route } from 'react-router-dom'
import { NumbersProvider } from './contexts/NumbersContext'
import Home from './pages/Home'
import Admin from './pages/Admin'

// HashRouter evita 404 ao recarregar rotas no GitHub Pages.
export default function App() {
  return (
    <NumbersProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </HashRouter>
    </NumbersProvider>
  )
}
