import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { updatePassword } from '../services/authService'
import { validatePassword, validatePasswordMatch } from '../utils/validators'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    const pwErr = validatePassword(password)
    if (pwErr) { setError(pwErr); return }

    const matchErr = validatePasswordMatch(password, confirm)
    if (matchErr) { setError(matchErr); return }

    setLoading(true)
    const result = await updatePassword(password)
    setLoading(false)

    if (!result.success) {
      setError(result.error || 'No se pudo actualizar la contraseña.')
    } else {
      setDone(true)
      setTimeout(() => navigate('/dashboard'), 2000)
    }
  }

  if (done) {
    return (
      <AuthLayout>
        <div className="auth-message">
          <div className="auth-message-icon" style={{ background: 'var(--color-success-100)', color: 'var(--color-success-600)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6L9 17l-5-5" />
            </svg>
          </div>
          <h2>Contraseña actualizada</h2>
          <p>Tu contraseña ha sido cambiada exitosamente. Serás redirigido al dashboard.</p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <div style={{ marginBottom: 'var(--space-5)' }}>
        <h1 className="auth-title">Nueva contraseña</h1>
        <p style={{ fontSize: 'var(--font-size-sm)', color: 'var(--color-neutral-500)' }}>
          Ingresa tu nueva contraseña
        </p>
      </div>

      {error && (
        <div className="alert alert-error" role="alert"><span>{error}</span></div>
      )}

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="reset-password">Nueva contraseña</label>
          <input
            id="reset-password"
            className="form-input"
            type="password"
            placeholder="Mínimo 8 caracteres"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="reset-confirm">Confirmar contraseña</label>
          <input
            id="reset-confirm"
            className="form-input"
            type="password"
            placeholder="Repite tu contraseña"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </div>
        <button id="reset-submit" type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
          {loading ? (<><span className="spinner spinner-sm" /> Actualizando…</>) : 'Actualizar contraseña'}
        </button>
      </form>
    </AuthLayout>
  )
}
