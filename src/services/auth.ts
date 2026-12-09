import { createContext, useContext } from 'react'

export type AuthRole = 'Admin' | 'Teacher' | 'Student'

export interface AuthUser {
  email: string
  name: string
  picture: string
  role: AuthRole | null
  recordId: string | null
}

interface AuthSessionContextValue {
  user: AuthUser
  refreshSession: () => Promise<AuthUser | null>
}

export const AuthUserContext = createContext<AuthSessionContextValue | null>(null)

export const useAuthUser = () => useContext(AuthUserContext)?.user ?? null

export function useRefreshAuthSession() {
  const context = useContext(AuthUserContext)
  if (!context) throw new Error('Auth session context is not available.')
  return context.refreshSession
}

export const roleDashboardPath: Record<AuthRole, string> = {
  Admin: '/admin/dashboard',
  Teacher: '/teacher/dashboard',
  Student: '/student/dashboard',
}
