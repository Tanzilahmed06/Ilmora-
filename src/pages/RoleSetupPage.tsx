import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, BriefcaseBusiness, GraduationCap, KeyRound, LogOut, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useRefreshAuthSession, useAuthUser, roleDashboardPath, type AuthRole } from '../services/auth'
import './RolePages.css'

interface SetupOptions {
  studentAvailable: boolean
  teacherAvailable: boolean
}

const roleOptions: Array<{
  role: AuthRole
  title: string
  description: string
  access: string
  icon: typeof ShieldCheck
}> = [
  { role: 'Admin', title: 'Administrator', description: 'Manage school records, staff access, and day-to-day operations.', access: 'Admin invitation code required', icon: ShieldCheck },
  { role: 'Teacher', title: 'Teacher', description: 'Work with your assigned classes, attendance, and homework.', access: 'Teacher invitation code and an active teacher record required', icon: BriefcaseBusiness },
  { role: 'Student', title: 'Student', description: 'View your own profile, attendance, assignments, and school updates.', access: 'Your verified Google email must be linked to your student record; no code required', icon: GraduationCap },
]

async function responseError(response: Response) {
  const result = await response.json().catch(() => null) as { error?: unknown } | null
  return typeof result?.error === 'string' ? result.error : `Request failed (${response.status}).`
}

export function RoleSetupPage() {
  const user = useAuthUser()
  const refreshSession = useRefreshAuthSession()
  const navigate = useNavigate()
  const [options, setOptions] = useState<SetupOptions | null>(null)
  const [selectedRole, setSelectedRole] = useState<AuthRole | null>(null)
  const [accessCode, setAccessCode] = useState('')
  const [error, setError] = useState('')
  const [signOutError, setSignOutError] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    let active = true
    void fetch('/auth/setup-options', { headers: { Accept: 'application/json' } })
      .then(async (response) => {
        if (!response.ok) throw new Error(await responseError(response))
        const result = await response.json() as SetupOptions
        if (active) setOptions(result)
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Could not load role setup options.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedRole) return
    setSubmitting(true)
    setError('')
    try {
      const response = await fetch('/auth/setup-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ role: selectedRole, accessCode: selectedRole === 'Student' ? undefined : accessCode }),
      })
      if (!response.ok) throw new Error(await responseError(response))
      const refreshedUser = await refreshSession()
      if (!refreshedUser?.role) throw new Error('Role setup was saved, but the updated session could not be verified. Refresh the page before continuing.')
      navigate(roleDashboardPath[refreshedUser.role], { replace: true })
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not complete role setup.')
    } finally {
      setSubmitting(false)
    }
  }

  const signOut = async () => {
    setSignOutError('')
    try {
      const response = await fetch('/auth/logout', { method: 'POST' })
      if (!response.ok) throw new Error('Sign-out request failed.')
      navigate('/login', { replace: true })
    } catch {
      setSignOutError('Could not sign out. Please try again.')
    }
  }

  const selectedOption = roleOptions.find((option) => option.role === selectedRole)
  const roleUnavailable = selectedRole === 'Teacher' && options?.teacherAvailable === false
    || selectedRole === 'Student' && options?.studentAvailable === false

  return <main className="role-setup-page">
    <header className="role-setup-header">
      <a className="role-setup-brand" href="/"><img src="/ilmora-emblem.png" alt="" /><span><strong>Ilmora</strong><small>Knowledge, Connected.</small></span></a>
      <button className="role-signout" onClick={() => void signOut()}><LogOut size={15} /> Sign out</button>
    </header>
    <section className="role-setup-content">
      <div className="role-welcome-copy">
        <span className="role-eyebrow">WELCOME TO ILMORA</span>
        <h1>Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1>
        <p>Your Google account is signed in. Choose the school role assigned to you to continue.</p>
        <div className="signed-in-email"><span>Signed in as</span><strong>{user?.email}</strong></div>
      </div>

      <div className="role-setup-card">
        <div className="role-card-heading"><div><h2>Choose your portal</h2><p>Role access is verified and saved by the school server.</p></div><span className="verified-mark"><ShieldCheck size={18} /></span></div>

        {loading ? <div className="role-loading" role="status">Checking your school access…</div> : <>
          <div className="role-choice-grid" role="group" aria-label="Available school roles">
            {roleOptions.map(({ role, title, description, access, icon: Icon }) => {
              const unavailable = role === 'Student' && !options?.studentAvailable
                || role === 'Teacher' && !options?.teacherAvailable
              return <button key={role} type="button" className={`role-choice ${selectedRole === role ? 'selected' : ''}`} onClick={() => { setSelectedRole(role); setError('') }} aria-pressed={selectedRole === role}>
                <span className={`role-choice-icon role-${role.toLowerCase()}`}><Icon size={20} /></span>
                <span className="role-choice-title">{title}</span>
                <span className="role-choice-description">{description}</span>
                <span className={`role-access-note ${unavailable ? 'unavailable' : ''}`}>{unavailable ? role === 'Student' ? 'No linked active student record found for this email.' : 'No linked active teacher record found for this email.' : access}</span>
              </button>
            })}
          </div>

          {selectedOption && <form className="role-setup-form" onSubmit={(event) => void submit(event)}>
            {selectedRole !== 'Student' && <label className="role-code-field"><span><KeyRound size={15} /> {selectedRole} access code</span><input type="password" autoComplete="one-time-code" value={accessCode} onChange={(event) => setAccessCode(event.target.value)} required disabled={roleUnavailable} placeholder="Enter your invitation code" /></label>}
            {selectedRole === 'Student' && <p className="role-no-code-note">No access code is needed. Your school must first link this Google email to your student record.</p>}
            {error && <div className="role-error" role="alert">{error}</div>}
            <button className="role-submit-button" type="submit" disabled={submitting || roleUnavailable || loading || (selectedRole !== 'Student' && !accessCode.trim())}>
              {submitting ? 'Verifying access…' : `Continue as ${selectedOption.title}`} <ArrowRight size={16} />
            </button>
          </form>}
        </>}
        {signOutError && <p className="role-error" role="alert">{signOutError}</p>}
        <p className="role-security-note"><ShieldCheck size={14} /> Your portal permissions are stored on the school server, not in this browser.</p>
      </div>
      <p className="role-setup-footer">Need access? Contact your school administrator.</p>
    </section>
  </main>
}
