import { useState } from 'react'
import { useNumbers } from '../hooks/useNumbers'
import BingoCard from '../components/BingoCard/BingoCard'
import TableView from '../components/TableView/TableView'
import ClaimModal from '../components/ClaimModal/ClaimModal'

export default function Home() {
  const { numbers, loading, error, stats, claim } = useNumbers()
  const [view, setView] = useState('card') // 'card' | 'table'
  const [selected, setSelected] = useState(null)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <header className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Escolha seu número
        </h1>
        <p className="mt-2 text-slate-500">
          Clique em um número disponível e reserve com o seu nome.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-emerald-300 bg-emerald-50" />
            {stats.available} disponíveis
          </span>
          <span className="text-slate-300">•</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full border border-slate-300 bg-slate-100" />
            {stats.taken} reservados
          </span>
        </div>
      </header>

      {loading && (
        <p className="py-12 text-center text-slate-500">Carregando números…</p>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-center text-red-700">
          Não foi possível carregar os números: {error}
        </div>
      )}

      {!loading && !error && (
        <>
          {view === 'card' ? (
            <BingoCard numbers={numbers} onSelect={setSelected} />
          ) : (
            <TableView numbers={numbers} />
          )}

          {/* Toggle cartela / tabela */}
          <div className="mt-8 flex justify-center">
            <div className="inline-flex rounded-full border border-slate-200 bg-white p-1 shadow-sm">
              <ToggleButton
                active={view === 'card'}
                onClick={() => setView('card')}
              >
                Cartela
              </ToggleButton>
              <ToggleButton
                active={view === 'table'}
                onClick={() => setView('table')}
              >
                Tabela
              </ToggleButton>
            </div>
          </div>
        </>
      )}

      {selected && (
        <ClaimModal
          number={selected}
          onConfirm={(name) => claim(selected.id, name)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}

function ToggleButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-5 py-1.5 text-sm font-medium transition ${
        active
          ? 'bg-emerald-500 text-white shadow-sm'
          : 'text-slate-600 hover:text-slate-900'
      }`}
    >
      {children}
    </button>
  )
}
