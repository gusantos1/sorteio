import { useState } from 'react'
import { useNumbers } from '../../hooks/useNumbers'
import TableView from '../TableView/TableView'

/**
 * Painel administrativo: lista todos os números e permite liberar
 * (desvincular) qualquer reserva. Renderizado apenas após o gating
 * de senha na página Admin.
 */
export default function AdminPanel() {
  const { numbers, loading, stats, release } = useNumbers()
  const [busyId, setBusyId] = useState(null)
  const [feedback, setFeedback] = useState(null)

  async function handleRelease(n) {
    const ok = window.confirm(
      `Liberar o número ${n.id} (reservado por ${n.owner_name})?`
    )
    if (!ok) return

    setBusyId(n.id)
    setFeedback(null)
    try {
      await release(n.id)
      setFeedback({ type: 'ok', msg: `Número ${n.id} liberado.` })
    } catch (err) {
      setFeedback({ type: 'err', msg: err.message })
    } finally {
      setBusyId(null)
    }
  }

  if (loading) {
    return <p className="text-slate-500">Carregando…</p>
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 text-sm">
        <Stat label="Total" value={stats.total} />
        <Stat label="Reservados" value={stats.taken} />
        <Stat label="Disponíveis" value={stats.available} />
      </div>

      {feedback && (
        <div
          className={`rounded-lg px-4 py-2.5 text-sm ${
            feedback.type === 'ok'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-red-50 text-red-700'
          }`}
        >
          {feedback.msg}
        </div>
      )}

      <TableView
        numbers={numbers}
        onAction={handleRelease}
        actionLabel="Liberar"
        busyId={busyId}
      />
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-2">
      <span className="block text-xs text-slate-500">{label}</span>
      <span className="text-lg font-bold tabular-nums text-slate-900">{value}</span>
    </div>
  )
}
