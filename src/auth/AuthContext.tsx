import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { authService } from './auth.service'
import type { AuthUser, SignUpInput } from './auth.types'

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  signIn: (email: string, password: string, remember: boolean) => Promise<{ success: boolean; error?: string }>
  signUp: (input: SignUpInput) => Promise<{ success: boolean; error?: string }>
  signOut: () => Promise<void>
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => authService.getCurrentUser())
  const [isLoading, setIsLoading] = useState(false)

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isLoading,
    async signIn(email, password, remember) {
      setIsLoading(true)
      try {
        const result = await authService.signIn(email, password)
        if (result.success && result.user) {
          if (!remember) sessionStorage.setItem('boxoral-auth-session-short-v1', JSON.stringify(result.user))
          setUser(result.user)
        }
        return { success: result.success, error: result.error }
      } finally {
        setIsLoading(false)
      }
    },
    async signUp(input) {
      setIsLoading(true)
      try {
        const result = await authService.signUp(input)
        if (result.success && result.user) setUser(result.user)
        return { success: result.success, error: result.error }
      } finally {
        setIsLoading(false)
      }
    },
    async signOut() {
      await authService.signOut()
      sessionStorage.removeItem('boxoral-auth-session-short-v1')
      setUser(null)
    },
    async requestPasswordReset(email) {
      setIsLoading(true)
      try {
        const result = await authService.requestPasswordReset(email)
        return { success: result.success, error: result.error }
      } finally {
        setIsLoading(false)
      }
    },
  }), [user, isLoading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
