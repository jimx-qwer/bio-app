import { Navigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthProvider'
import AuthLayout from '../components/AuthLayout'
import RegisterForm from '../components/RegisterForm'

export default function RegisterPage() {
  const { user, initializing } = useAuth()

  if (initializing) {
    return (
      <div className="page-loader">
        <span className="spinner spinner-lg" />
      </div>
    )
  }

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <AuthLayout>
      <RegisterForm />
    </AuthLayout>
  )
}
