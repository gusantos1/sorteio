import { createContext, useContext, useEffect, useReducer } from 'react'
import { supabase } from '../lib/supabase'

const NumbersContext = createContext(null)

const initialState = {
  numbers: [],   // [{ id, owner_name, claimed_at }]
  loading: true,
  error: null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD_START':
      return { ...state, loading: true, error: null }
    case 'LOAD_SUCCESS':
      return { ...state, loading: false, numbers: action.payload }
    case 'LOAD_ERROR':
      return { ...state, loading: false, error: action.payload }
    case 'UPSERT_ONE': {
      // Substitui um número (usado pelo Realtime e após ações).
      const next = state.numbers.map((n) =>
        n.id === action.payload.id ? { ...n, ...action.payload } : n
      )
      return { ...state, numbers: next }
    }
    default:
      return state
  }
}

export function NumbersProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Carga inicial + inscrição Realtime
  useEffect(() => {
    let active = true

    async function load() {
      dispatch({ type: 'LOAD_START' })
      const { data, error } = await supabase
        .from('numbers')
        .select('id, owner_name, claimed_at')
        .order('id', { ascending: true })

      if (!active) return
      if (error) {
        dispatch({ type: 'LOAD_ERROR', payload: error.message })
      } else {
        dispatch({ type: 'LOAD_SUCCESS', payload: data })
      }
    }

    load()

    const channel = supabase
      .channel('numbers-changes')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'numbers' },
        (payload) => {
          dispatch({ type: 'UPSERT_ONE', payload: payload.new })
        }
      )
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [])

  return (
    <NumbersContext.Provider value={{ state, dispatch }}>
      {children}
    </NumbersContext.Provider>
  )
}

export function useNumbersContext() {
  const ctx = useContext(NumbersContext)
  if (!ctx) {
    throw new Error('useNumbersContext deve ser usado dentro de <NumbersProvider>')
  }
  return ctx
}
