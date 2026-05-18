import { Link } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'

export default function VerificationPage() {
  return (
    <AuthLayout>
      <div className="auth-message">
        <div className="auth-message-icon">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="M22 4L12 13L2 4" />
          </svg>
        </div>
        <h2>Verifica tu correo electrónico</h2>
        <p>
          Hemos enviado un enlace de verificación a tu correo.
          Revisa tu bandeja de entrada y haz clic en el enlace para activar tu cuenta.
        </p>
        <p style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-neutral-400)', marginBottom: 'var(--space-4)' }}>
          Si no ves el correo, revisa tu carpeta de spam.
        </p>
        <Link to="/login" className="btn btn-secondary">
          Ir a inicio de sesión
        </Link>
      </div>
    </AuthLayout>
  )
}
