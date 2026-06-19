/**
 * Tabela da relação número ↔ pessoa.
 * Props:
 *  - numbers: lista de números
 *  - actionLabel / onAction: opcionais — exibe coluna de ação (usado no admin)
 */
export default function TableView({ numbers, onAction, actionLabel, busyId }) {
  const fmt = (iso) =>
    iso
      ? new Date(iso).toLocaleString('pt-BR', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '—'

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white animate-slide-up">
      <div className="max-h-[60vh] overflow-y-auto">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Número</th>
              <th className="px-4 py-3 font-semibold">Nome</th>
              <th className="px-4 py-3 font-semibold">Reservado em</th>
              {onAction && <th className="px-4 py-3 font-semibold text-right">Ação</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {numbers.map((n) => (
              <tr key={n.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-2.5 font-semibold tabular-nums text-slate-900">
                  {n.id}
                </td>
                <td className="px-4 py-2.5 text-slate-700">
                  {n.owner_name || (
                    <span className="text-emerald-600">Disponível</span>
                  )}
                </td>
                <td className="px-4 py-2.5 tabular-nums text-slate-500">
                  {fmt(n.claimed_at)}
                </td>
                {onAction && (
                  <td className="px-4 py-2.5 text-right">
                    {n.owner_name ? (
                      <button
                        type="button"
                        onClick={() => onAction(n)}
                        disabled={busyId === n.id}
                        className="rounded-md border border-red-200 px-3 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {busyId === n.id ? '…' : actionLabel || 'Liberar'}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-300">—</span>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
