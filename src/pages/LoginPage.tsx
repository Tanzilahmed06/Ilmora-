import { useState, type FormEvent } from 'react'
import { ArrowRight, BookOpen, CalendarCheck2, ChartNoAxesCombined, ClipboardCheck, LockKeyhole, Mail, MapPin, Phone, UsersRound } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import './LoginPage.css'

const features = [
  { title: 'Student & staff records', description: 'Keep essential school information organized in one place.', icon: UsersRound, tone: 'blue' },
  { title: 'Daily attendance', description: 'Record attendance by class and review it when you need it.', icon: ClipboardCheck, tone: 'teal' },
  { title: 'Classes & homework', description: 'Bring class details, assignments, and schedules together.', icon: BookOpen, tone: 'gold' },
  { title: 'Updates & reports', description: 'Share school notices and get a clearer view of activity.', icon: ChartNoAxesCombined, tone: 'violet' },
]

export function LoginPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const authError = searchParams.get('authError')
  const authErrorMessages: Record<string, string> = {
    configuration: 'Google sign-in is not configured yet. Add the OAuth client secret to the local .env file.',
    cancelled: 'Google sign-in was cancelled.',
    invalid_state: 'Your sign-in session expired. Please try again.',
    not_authorized: 'Google could not verify the email address for this account. Try another Google account.',
    failed: 'Google sign-in could not be completed. Check the OAuth settings and try again.',
  }

  async function handlePasswordSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordError('')
    setSubmitting(true)
    try {
      const response = await fetch('/auth/password/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const result = await response.json().catch(() => null) as { error?: unknown } | null
      if (!response.ok) throw new Error(typeof result?.error === 'string' ? result.error : 'Sign-in failed. Try again.')
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Sign-in failed. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return <div className="ilmora-public-page">
    <header className="public-nav">
      <Link className="public-brand" to="/login" aria-label="Ilmora home">
        <img src="/ilmora-emblem.png" alt="" />
        <span><strong>Ilmora</strong><small>Knowledge, Connected.</small></span>
      </Link>
      <nav aria-label="Public navigation">
        <a href="#features">Features</a>
        <a className="preview-link" href="/auth/google">Sign in to Ilmora <ArrowRight size={15} /></a>
      </nav>
    </header>

    <main>
      <section className="public-hero">
        <div className="hero-copy">
          <div className="hero-eyebrow"><CalendarCheck2 size={15} /> EDUCATION MANAGEMENT, CONNECTED</div>
          <h1>Less admin chaos.<br /><span>More room to teach.</span></h1>
          <p className="hero-description">Ilmora brings the everyday work of running a school into one clear, connected workspace—from student records and attendance to classes, homework, and school updates.</p>
          <div className="hero-highlights">
            <div><span className="highlight-check">✓</span> One organized school workspace</div>
            <div><span className="highlight-check">✓</span> Useful information at a glance</div>
          </div>
          <a className="hero-cta" href="#features">Discover what Ilmora can do <ArrowRight size={16} /></a>
        </div>

        <aside className="sign-in-card" aria-labelledby="sign-in-title">
          <img className="sign-in-logo" src="/ilmora-logo.jpeg" alt="Ilmora — Knowledge, Connected" />
          <h2 id="sign-in-title">Welcome to Ilmora</h2>
          <p>Sign in to your school workspace</p>
          <form className="password-sign-in" onSubmit={handlePasswordSignIn}>
            <label htmlFor="sign-in-email">Email address</label>
            <div className="sign-in-input-wrap">
              <Mail size={16} aria-hidden="true" />
              <input
                autoComplete="username"
                id="sign-in-email"
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@school.com"
                maxLength={254}
                required
              />
            </div>
            <label htmlFor="sign-in-password">Password</label>
            <div className="sign-in-input-wrap">
              <LockKeyhole size={16} aria-hidden="true" />
              <input
                autoComplete="current-password"
                id="sign-in-password"
                name="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                maxLength={1024}
                required
              />
            </div>
            {passwordError && <p className="sign-in-notice" role="alert">{passwordError}</p>}
            <button className="password-submit" type="submit" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Sign in with email'}
              {!submitting && <ArrowRight size={16} />}
            </button>
          </form>
          {authError && <p className="sign-in-notice" role="alert">{authErrorMessages[authError] ?? authErrorMessages.failed}</p>}
          <div className="sign-in-divider"><span>OR CONTINUE WITH GOOGLE</span></div>
          <a className="google-sign-in" href="/auth/google">
            <span className="google-g" aria-hidden="true">G</span>
            <span>Continue with Google</span>
            <ArrowRight size={16} />
          </a>
          <p className="sign-in-footnote">Accounts are provisioned by your school. Only verified role accounts can access school data.</p>
        </aside>
      </section>

      <section className="features-section" id="features" aria-labelledby="features-title">
        <div className="features-heading">
          <div className="hero-eyebrow">BUILT FOR THE SCHOOL DAY</div>
          <h2 id="features-title">The essentials, working together.</h2>
          <p>A practical education ERP foundation for school teams, with the key workflows gathered in one place.</p>
        </div>
        <div className="feature-grid">
          {features.map(({ title, description, icon: Icon, tone }) => <article className="feature-card" key={title}>
            <div className={`feature-icon ${tone}`}><Icon size={19} /></div>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>)}
        </div>
      </section>
    </main>

    <footer className="public-footer">
      <div className="public-footer-brand">
        <strong>Ilmora</strong>
        <span>© 2026 Ilmora. Knowledge, Connected.</span>
      </div>
      <section className="footer-contact" aria-labelledby="contact-title">
        <h2 id="contact-title">Contact</h2>
        <div className="footer-contact-grid">
          <div className="footer-contact-person">
            <strong>Tanzil Ahmed</strong>
            <span><MapPin size={14} /> Bengaluru, Karnataka, India</span>
          </div>
          <a href="mailto:tanzilahmed030607@gmail.com"><Mail size={14} /> tanzilahmed030607@gmail.com</a>
          <a href="tel:+917483114780"><Phone size={14} /> 7483114780</a>
        </div>
      </section>
    </footer>
  </div>
}
