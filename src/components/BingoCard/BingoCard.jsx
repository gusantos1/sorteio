import NumberCircle from '../NumberCircle/NumberCircle'

/**
 * Grade 10x10 (números 1 a 100) no estilo cartela de bingo.
 */
export default function BingoCard({ numbers, onSelect }) {
  return (
    <div className="grid grid-cols-5 gap-2.5 sm:grid-cols-10 sm:gap-3">
      {numbers.map((n) => (
        <NumberCircle key={n.id} number={n} onClick={onSelect} />
      ))}
    </div>
  )
}
