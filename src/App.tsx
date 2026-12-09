import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AppLayout } from './components/layout'
import { AuthUserContext, roleDashboardPath, useAuthUser, type AuthRole, type AuthUser } from './services/auth'
import './App.css'

const AdminDashboard = lazy(() => import('./pages/RoleDashboards').then((module) => ({ default: module.AdminDashboard })))
const TeacherDashboard = lazy(() => import('./pages/RoleDashboards').then((module) => ({ default: module.TeacherDashboard })))
const StudentDashboard = lazy(() => import('./pages/RoleDashboards').then((module) => ({ default: module.StudentDashboard })))
const RoleSetupPage = lazy(() => import('./pages/RoleSetupPage').then((module) => ({ default: module.RoleSetupPage })))
const StudentsPage = lazy(() => import('./pages/ManagementPages').then((module) => ({ default: module.StudentsPage })))
const TeachersPage = lazy(() => import('./pages/ManagementPages').then((module) => ({ default: module.TeachersPage })))
const ClassesPage = lazy(() => import('./pages/ManagementPages').then((module) => ({ default: module.ClassesPage })))
const AttendancePage = lazy(() => import('./pages/SchoolPages').then((module) => ({ default: module.AttendancePage })))
const HomeworkPage = lazy(() => import('./pages/SchoolPages').then((module) => ({ default: module.HomeworkPage })))
const AnnouncementsPage = lazy(() => import('./pages/SchoolPages').then((module) => ({ default: module.AnnouncementsPage })))
const TimetablePage = lazy(() => import('./pages/OverviewPages').then((module) => ({ default: module.TimetablePage })))
const ReportsPage = lazy(() => import('./pages/OverviewPages').then((module) => ({ default: module.ReportsPage })))
const SettingsPage = lazy(() => import('./pages/OverviewPages').then((module) => ({ default: module.SettingsPage })))
const LoginPage = lazy(() => import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })))

function LoginRoute() {
  const navigate = useNavigate()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let active = true
    void fetch('/auth/session', { headers: { Accept: 'application/json' } })
      .then(async (response) => {
        if (response.status === 401) return
        if (!response.ok) throw new Error('Could not verify the sign-in session.')
        const result = await response.json() as { authenticated?: boolean; user?: AuthUser }
        if (result.authenticated && result.user && active) {
          navigate(result.user.role ? roleDashboardPath[result.user.role] : '/setup', { replace: true })
        }
      })
      .catch(() => undefined)
      .finally(() => { if (active) setChecking(false) })
    return () => { active = false }
  }, [navigate])

  if (checking) return <div className="loading-screen" role="status">Checking your sign-in…</div>
  return <LoginPage />
}

function NotFound() {
  return <div className="not-found"><strong>404</strong><h1>Page not found</h1><p>The page you’re looking for isn’t available in your workspace.</p><Link className="button button-primary" to="/dashboard">Back to dashboard</Link></div>
}

async function requestAuthUser(): Promise<AuthUser | null> {
  const response = await fetch('/auth/session', { headers: { Accept: 'application/json' } })
  if (response.status === 401) return null
  if (!response.ok) throw new Error('Could not verify the sign-in session.')
  const result = await response.json() as { authenticated?: boolean; user?: AuthUser }
  return result.authenticated ? result.user ?? null : null
}

function ProtectedWorkspace() {
  const [session, setSession] = useState<
    | { status: 'checking' }
    | { status: 'unauthenticated' }
    | { status: 'error' }
    | { status: 'authenticated'; user: AuthUser }
  >({ status: 'checking' })
  const location = useLocation()
  const navigate = useNavigate()

  const refreshSession = useCallback(async () => {
    try {
      const user = await requestAuthUser()
      setSession(user ? { status: 'authenticated', user } : { status: 'unauthenticated' })
      return user
    } catch (error) {
      setSession({ status: 'error' })
      throw error
    }
  }, [])

  useEffect(() => {
    let active = true
    void requestAuthUser()
      .then((user) => {
        if (active) setSession(user ? { status: 'authenticated', user } : { status: 'unauthenticated' })
      })
      .catch(() => { if (active) setSession({ status: 'error' }) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    const handleExpiredSession = () => {
      setSession({ status: 'unauthenticated' })
      navigate('/login', { replace: true })
    }
    window.addEventListener('ilmora:session-expired', handleExpiredSession)
    return () => window.removeEventListener('ilmora:session-expired', handleExpiredSession)
  }, [navigate])

  if (session.status === 'checking') return <div className="loading-screen" role="status">Checking your sign-in…</div>
  if (session.status === 'unauthenticated') return <Navigate to="/login" replace />
  if (session.status === 'error') return <div className="loading-screen" role="alert">Could not verify your sign-in or role. Check that the local API is running, then <Link to="/login">return to sign in</Link>.</div>

  const user = session.user
  if (!user.role && location.pathname !== '/setup') return <Navigate to="/setup" replace />
  if (user.role && location.pathname === '/setup') return <Navigate to={roleDashboardPath[user.role]} replace />

  return <AuthUserContext.Provider value={{ user, refreshSession }}><Outlet /></AuthUserContext.Provider>
}

function RequireRole({ role }: { role: AuthRole }) {
  const user = useAuthUser()
  if (!user?.role) return <Navigate to="/setup" replace />
  if (user.role !== role) return <Navigate to={roleDashboardPath[user.role]} replace />
  return <Outlet />
}

function RoleDashboardRedirect() {
  const user = useAuthUser()
  return user?.role
    ? <Navigate to={roleDashboardPath[user.role]} replace />
    : <Navigate to="/setup" replace />
}

export default function App() {
  return <Suspense fallback={<div className="loading-screen" role="status">Loading workspace…</div>}><Routes>
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="login" element={<LoginRoute />} />
    <Route element={<ProtectedWorkspace />}>
      <Route path="setup" element={<RoleSetupPage />} />
      <Route path="dashboard" element={<RoleDashboardRedirect />} />
      <Route element={<RequireRole role="Admin" />}>
        <Route element={<AppLayout />}>
          <Route path="admin/dashboard" element={<AdminDashboard />} />
          <Route path="students" element={<StudentsPage />} />
          <Route path="teachers" element={<TeachersPage />} />
          <Route path="classes" element={<ClassesPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="homework" element={<HomeworkPage />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="timetable" element={<TimetablePage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route element={<RequireRole role="Teacher" />}>
        <Route element={<AppLayout />}>
          <Route path="teacher/dashboard" element={<TeacherDashboard />} />
          <Route path="teacher/attendance" element={<AttendancePage />} />
          <Route path="teacher/homework" element={<HomeworkPage />} />
        </Route>
      </Route>
      <Route element={<RequireRole role="Student" />}>
        <Route element={<AppLayout />}>
          <Route path="student/dashboard" element={<StudentDashboard />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes></Suspense>
}
