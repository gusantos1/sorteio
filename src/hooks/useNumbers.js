import { useMemo } from 'react'
import { supabase } from '../lib/supabase'
import { useNumbersContext } from '../contexts/NumbersContext'

/**
 * Hook de acesso aos números. Expõe os dados do contexto e as
 * ações de escrita (claim/release) que chamam as funções RPC do
 * Supabase. O Realtime cuida de propagar a mudança ao estado.
 */
export function useNumbers() {
  const { state, dispatch } = useNumbersContext()

  const stats = useMemo(() => {
    const total = state.numbers.length
    const taken = state.numbers.filter((n) => n.owner_name).length
    return { total, taken, available: total - taken }
  }, [state.numbers])

  /** Reserva um número para uma pessoa. Lança em caso de erro. */
  async function claim(id, name) {
    const { data, error } = await supabase.rpc('claim_number', {
      p_id: id,
      p_name: name,
    })
    if (error) throw new Error(traduzErro(error.message))
    // Atualização otimista (Realtime confirma logo em seguida).
    if (data) dispatch({ type: 'UPSERT_ONE', payload: data })
    return data
  }

  /** Libera um número (ação de admin). Lança em caso de erro. */
  async function release(id) {
    const { data, error } = await supabase.rpc('release_number', {
      p_id: id,
    })
    if (error) throw new Error(traduzErro(error.message))
    if (data) dispatch({ type: 'UPSERT_ONE', payload: data })
    return data
  }

  return {
    numbers: state.numbers,
    loading: state.loading,
    error: state.error,
    stats,
    claim,
    release,
  }
}

function traduzErro(msg = '') {
  if (msg.includes('indisponível')) return 'Este número já foi reservado.'
  if (msg.includes('Nome inválido')) return 'Informe um nome válido.'
  return msg || 'Ocorreu um erro. Tente novamente.'
}
