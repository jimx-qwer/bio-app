import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react'
import type { User, Session } from '@supabase/supabase-js'
import { supabase } from './supabaseClient'

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface UserProfile {
  id: string
  full_name: string | null
  role: 'estudiante' | 'docente' | 'administrador'
  institution: string | null
  created_at: string
}

interface AuthState {
  user: User | null
  session: Session | null
  profile: UserProfile | null
  loading: boolean
  /** True while the *initial* session check is happening */
  initializing: boolean
}

interface AuthContextValue extends AuthState {
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

/* ------------------------------------------------------------------ */
/*  Provider                                                           */
/* ------------------------------------------------------------------ */

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    session: null,
    profile: null,
    loading: false,
    initializing: true,
  })

  /* Fetch profile from the `profiles` table ----------------------- */
  const fetchProfile = useCallback(async (userId: string) => {
    // Check if it's the mock user
    if (userId === 'mock-student-id') {
      return {
        id: 'mock-student-id',
        full_name: 'Estudiante de Prueba',
        role: 'estudiante',
        institution: 'BioSeq University',
        created_at: new Date().toISOString(),
      } as UserProfile
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, role, institution, created_at')
        .eq('id', userId)
        .single()

      if (error) {
        console.warn('Could not fetch profile:', error.message)
        return null
      }
      return data as UserProfile
    } catch {
      return null
    }
  }, [])

  /* Refresh profile for current user ------------------------------ */
  const refreshProfile = useCallback(async () => {
    const userId = state.user?.id
    if (!userId) return
    const profile = await fetchProfile(userId)
    setState((prev) => ({ ...prev, profile }))
  }, [state.user?.id, fetchProfile])

  /* Sign out ------------------------------------------------------- */
  const signOut = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true }))
    
    // Clear demo session
    sessionStorage.removeItem('bioseq_demo_session')
    
    await supabase.auth.signOut()
    setState({
      user: null,
      session: null,
      profile: null,
      loading: false,
      initializing: false,
    })
  }, [])

  /* Initial session + listener ------------------------------------ */
  useEffect(() => {
    let cancelled = false

    // Check if there is an active demo session first
    const demoSessionStr = sessionStorage.getItem('bioseq_demo_session')
    if (demoSessionStr) {
      try {
        const demoData = JSON.parse(demoSessionStr)
        setState({
          user: demoData.user,
          session: demoData.session,
          profile: demoData.profile,
          loading: false,
          initializing: false,
        })
        return
      } catch {
        sessionStorage.removeItem('bioseq_demo_session')
      }
    }

    // 1. Get current session from Supabase
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (cancelled) return

      if (user) {
        const {
          data: { session },
        } = await supabase.auth.getSession()
        const profile = await fetchProfile(user.id)
        setState({
          user,
          session: session ?? null,
          profile,
          loading: false,
          initializing: false,
        })
      } else {
        setState({
          user: null,
          session: null,
          profile: null,
          loading: false,
          initializing: false,
        })
      }
    })

    // 2. Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (cancelled) return

      const user = session?.user ?? null

      if (user) {
        const profile = await fetchProfile(user.id)
        setState({
          user,
          session,
          profile,
          loading: false,
          initializing: false,
        })
      } else {
        // Only clear if not in demo session
        if (!sessionStorage.getItem('bioseq_demo_session')) {
          setState({
            user: null,
            session: null,
            profile: null,
            loading: false,
            initializing: false,
          })
        }
      }
    })

    return () => {
      cancelled = true
      subscription.unsubscribe()
    }
  }, [fetchProfile])


  return (
    <AuthContext.Provider
      value={{
        ...state,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

/* ------------------------------------------------------------------ */
/*  Hook                                                               */
/* ------------------------------------------------------------------ */

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
