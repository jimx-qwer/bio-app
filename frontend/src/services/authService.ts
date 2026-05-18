import { supabase } from '../auth/supabaseClient'

/* ------------------------------------------------------------------ */
/*  Error messages — never expose raw Supabase errors to the user     */
/* ------------------------------------------------------------------ */

const USER_FRIENDLY_ERRORS: Record<string, string> = {
  'Invalid login credentials': 'Correo o contraseña incorrectos.',
  'Email not confirmed': 'Tu correo aún no ha sido verificado. Revisa tu bandeja de entrada.',
  'User already registered': 'Ya existe una cuenta con este correo electrónico.',
  'Password should be at least 6 characters': 'La contraseña debe tener al menos 6 caracteres.',
  'Email rate limit exceeded': 'Demasiados intentos. Espera unos minutos antes de volver a intentar.',
  'For security purposes, you can only request this after': 'Debes esperar antes de solicitar otro correo de recuperación.',
}

function friendlyError(raw: string): string {
  for (const [key, msg] of Object.entries(USER_FRIENDLY_ERRORS)) {
    if (raw.includes(key)) return msg
  }
  return 'Ocurrió un error inesperado. Intenta de nuevo más tarde.'
}

/* ------------------------------------------------------------------ */
/*  Auth Service                                                       */
/* ------------------------------------------------------------------ */

export interface AuthResult {
  success: boolean
  error?: string
}

/** Sign in with email + password */
export async function signIn(email: string, password: string): Promise<AuthResult> {
  // --- Bypass/Mock Login for Testing without Supabase ---
  if (email.trim().toLowerCase() === 'estudiante@bioseq.edu' && password === 'Password123') {
    const mockUser = {
      id: 'mock-student-id',
      email: 'estudiante@bioseq.edu',
      app_metadata: {},
      user_metadata: {
        full_name: 'Estudiante de Prueba',
        institution: 'BioSeq University',
      },
      aud: 'authenticated',
      created_at: new Date().toISOString(),
    }

    const mockSession = {
      access_token: 'mock-jwt-token',
      token_type: 'bearer',
      expires_in: 3600,
      refresh_token: 'mock-refresh-token',
      user: mockUser,
    }

    const mockProfile = {
      id: 'mock-student-id',
      full_name: 'Estudiante de Prueba',
      role: 'estudiante',
      institution: 'BioSeq University',
      created_at: new Date().toISOString(),
    }

    // Save mock session locally so AuthProvider detects it
    sessionStorage.setItem('bioseq_demo_session', JSON.stringify({
      user: mockUser,
      session: mockSession,
      profile: mockProfile
    }))

    // Dispatch a dummy storage event so AuthProvider can trigger onAuthStateChange behavior
    window.dispatchEvent(new Event('storage'))
    
    // Trigger window reload or state change smoothly (or let the app redirect)
    // We force reload so AuthProvider re-reads sessionStorage immediately
    setTimeout(() => {
      window.location.href = '/dashboard'
    }, 100)

    return { success: true }
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) {
    return { success: false, error: friendlyError(error.message) }
  }
  return { success: true }
}


/** Register with email + password + metadata */
export async function signUp(
  email: string,
  password: string,
  fullName: string,
  institution?: string
): Promise<AuthResult> {
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        institution: institution || null,
      },
    },
  })
  if (error) {
    return { success: false, error: friendlyError(error.message) }
  }
  return { success: true }
}

/** Send password reset email */
export async function resetPassword(email: string): Promise<AuthResult> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) {
    return { success: false, error: friendlyError(error.message) }
  }
  return { success: true }
}

/** Update password (after reset link click) */
export async function updatePassword(newPassword: string): Promise<AuthResult> {
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) {
    return { success: false, error: friendlyError(error.message) }
  }
  return { success: true }
}

/** Sign out */
export async function signOutUser(): Promise<void> {
  await supabase.auth.signOut()
}
