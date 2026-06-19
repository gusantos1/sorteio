import { useEffect, useRef, useState } from 'react'

/**
 * Modal de reserva. Abre ao clicar num número disponível e pede o nome.
 * Props:
 *  - number: o número selecionado ({ id, ... })
 *  - onConfirm(name): Promise — grava a reserva
 *  - onClose(): fecha o modal
 */
export default function ClaimModal({ number, onConfirm, onClose }) {
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const inputRef = useRef(null)

  // Foco automático no campo ao abrir.
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Fecha com ESC.
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [submitting, onClose])

  const trimmed = name.trim()
  const valid = trimmed.length >= 2 && trimmed.length <= 60

  async function handleSubmit(e) {
    e.preventDefault()
    if (!valid || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      await onConfirm(trimmed)
      onClose()
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-slate-900/60 animate-fade-in"
        onClick={() => !submitting && onClose()}
      />

      {/* Card */}
      <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl animate-scale-in">
        <div className="mb-5 flex flex-col items-center text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500 text-2xl font-bold text-white shadow-lg shadow-emerald-200">
            {number.id}
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            Reservar número {number.id}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Esta reserva é definitiva. Confira antes de confirmar.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="claim-name"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Seu nome
          </label>
          <input
            id="claim-name"
            ref={inputRef}
            type="text"
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
            placeholder="Digite seu nome"
            disabled={submitting}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 disabled:opacity-60"
          />

          {error && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={!valid || submitting}
              className="flex-1 rounded-lg bg-emerald-500 px-4 py-2.5 font-medium text-white shadow-sm transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Salvando…' : 'Confirmar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
