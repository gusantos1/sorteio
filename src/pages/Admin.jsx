import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import AdminPanel from '../components/AdminPanel/AdminPanel'

const SESSION_KEY = 'sorteio_admin_ok'

/**
 * Página de administração. A senha é verificada no servidor (Supabase)
 * pela função RPC `verify_admin_password` — o hash nunca chega ao cliente.
 * O flag de sessão (sessionStorage) apenas evita repetir o login na aba.
 * NÃO é autenticação real; para isso, migrar para Supabase Auth.
 */
export default function Admin() {
  const [authed, setAuthed] = useState(
    () => sessionStorage.getItem(SESSION_KEY) === '1'
  )
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const { data, error: rpcError } = await supabase.rpc(
        'verify_admin_password',
        { p_password: password }
      )
      if (rpcError) throw rpcError
      if (data === true) {
        sessionStorage.setItem(SESSION_KEY, '1')
        setAuthed(true)
      } else {
        setError('Senha incorreta.')
      }
    } catch (err) {
      setError(err.message || 'Não foi possível validar a senha.')
    } finally {
      setSubmitting(false)
    }
  }

  function handleLogout() {
    sessionStorage.removeItem(SESSION_KEY)
    setAuthed(false)
    setPassword('')
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Administração</h1>
          <Link to="/" className="text-sm text-slate-400 hover:text-slate-600">
            ← Voltar à cartela
          </Link>
        </div>
        {authed && (
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-600 transition hover:bg-slate-50"
          >
            Sair
          </button>
        )}
      </div>

      {authed ? (
        <AdminPanel />
      ) : (
        <form
          onSubmit={handleLogin}
          className="mx-auto mt-8 max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <label
            htmlFor="admin-pass"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Senha do administrador
          </label>
          <input
            id="admin-pass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={submitting}
            autoFocus
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 disabled:opacity-60"
          />
          {error && (
            <p className="mt-2 text-sm text-red-600" role="alert">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting || !password}
            className="mt-4 w-full rounded-lg bg-emerald-500 px-4 py-2.5 font-medium text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? 'Verificando…' : 'Entrar'}
          </button>
        </form>
      )}
    </div>
  )
}
