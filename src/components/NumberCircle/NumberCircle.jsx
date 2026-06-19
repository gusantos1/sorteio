/**
 * Círculo individual de um número da cartela.
 * - Disponível: fundo sutil verde, clicável, com hover de elevação.
 * - Ocupado: fundo neutro, cursor bloqueado, mostra o nome no tooltip.
 */
export default function NumberCircle({ number, onClick }) {
  const taken = Boolean(number.owner_name)

  const base =
    'relative flex aspect-square items-center justify-center rounded-full ' +
    'border font-semibold tabular-nums transition-all duration-150 select-none ' +
    'text-sm sm:text-base'

  const available =
    'bg-emerald-50 border-emerald-200 text-emerald-700 cursor-pointer ' +
    'hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md hover:shadow-emerald-100 ' +
    'focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-1'

  const occupied =
    'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'

  return (
    <button
      type="button"
      disabled={taken}
      onClick={() => !taken && onClick(number)}
      title={taken ? `Reservado por ${number.owner_name}` : `Número ${number.id} disponível`}
      aria-label={
        taken
          ? `Número ${number.id}, reservado por ${number.owner_name}`
          : `Número ${number.id}, disponível`
      }
      className={`${base} ${taken ? occupied : available}`}
    >
      {number.id}
      {taken && (
        <span className="absolute -bottom-1 h-1.5 w-1.5 rounded-full bg-slate-300" />
      )}
    </button>
  )
}
