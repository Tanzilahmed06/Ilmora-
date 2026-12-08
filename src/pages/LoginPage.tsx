import { useState } from 'react'
import { ArrowRight, BookOpen, CalendarCheck2, ChartNoAxesCombined, ClipboardCheck, Mail, MapPin, Phone, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import './LoginPage.css'

const features = [
  { title: 'Student & staff records', description: 'Keep essential school information organized in one place.', icon: UsersRound, tone: 'blue' },
  { title: 'Daily attendance', description: 'Record attendance by class and review it when you need it.', icon: ClipboardCheck, tone: 'teal' },
  { title: 'Classes & homework', description: 'Bring class details, assignments, and schedules together.', icon: BookOpen, tone: 'gold' },
  { title: 'Updates & reports', description: 'Share school notices and get a clearer view of activity.', icon: ChartNoAxesCombined, tone: 'violet' },
]

export function LoginPage() {
  const [notice, setNotice] = useState('')

  return <div className="ilmora-public-page">
    <header className="public-nav">
      <Link className="public-brand" to="/login" aria-label="Ilmora home">
        <img src="/ilmora-emblem.png" alt="" />
        <span><strong>Ilmora</strong><small>Knowledge, Connected.</small></span>
      </Link>
      <nav aria-label="Public navigation">
        <a href="#features">Features</a>
        <Link className="preview-link" to="/dashboard">Explore product <ArrowRight size={15} /></Link>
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
          <button className="google-sign-in" type="button" onClick={() => setNotice('Google sign-in will be connected in the next setup step. This page does not authenticate accounts yet.')}>
            <span className="google-g" aria-hidden="true">G</span>
            <span>Continue with Google</span>
            <ArrowRight size={16} />
          </button>
          {notice && <p className="sign-in-notice" role="status">{notice}</p>}
          <div className="sign-in-divider"><span>SECURE SCHOOL ACCESS</span></div>
          <p className="sign-in-footnote">Google authentication is coming next. No credentials are needed for this preview.</p>
          <Link className="preview-button" to="/dashboard">Explore the product preview</Link>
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
