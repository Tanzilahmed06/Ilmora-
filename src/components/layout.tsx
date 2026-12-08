import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, Bell, BookOpen, CalendarDays, ChartNoAxesCombined, ChevronDown, ChevronLeft,
  ClipboardCheck, GraduationCap, LayoutDashboard, LogOut, Menu, Search, Settings, Users, X,
} from 'lucide-react'
import { getStudents } from '../services/students'

const navigation = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Students', path: '/students', icon: GraduationCap },
  { label: 'Teachers', path: '/teachers', icon: Users },
  { label: 'Classes & Sections', path: '/classes', icon: BookOpen },
  { label: 'Attendance', path: '/attendance', icon: ClipboardCheck },
  { label: 'Homework', path: '/homework', icon: CalendarDays },
  { label: 'Announcements', path: '/announcements', icon: Activity },
  { label: 'Timetable', path: '/timetable', icon: CalendarDays },
  { label: 'Reports', path: '/reports', icon: ChartNoAxesCombined },
  { label: 'Settings', path: '/settings', icon: Settings },
]

const titles: Record<string, string> = Object.fromEntries(navigation.map((item) => [item.path, item.label]))

export function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [studentSearch, setStudentSearch] = useState<{ query: string; results: Awaited<ReturnType<typeof getStudents>>; error: string }>({ query: '', results: [], error: '' })
  const location = useLocation()
  const navigate = useNavigate()
  const pageTitle = titles[location.pathname] ?? 'Dashboard'
  const matchingPages = navigation.filter((item) => item.label.toLowerCase().includes(globalSearch.trim().toLowerCase()))
  useEffect(() => {
    const query = globalSearch.trim().toLowerCase()
    let active = true
    if (query.length < 2) return () => { active = false }
    void getStudents()
      .then((students) => {
        if (active) setStudentSearch({ query, results: students.filter((student) => `${student.name} ${student.admissionNo}`.toLowerCase().includes(query)).slice(0, 3), error: '' })
      })
      .catch((reason: unknown) => { if (active) setStudentSearch({ query, results: [], error: reason instanceof Error ? reason.message : 'Student search failed.' }) })
    return () => { active = false }
  }, [globalSearch])
  const query = globalSearch.trim().toLowerCase()
  const matchingStudents = query.length >= 2 && studentSearch.query === query ? studentSearch.results : []
  const searchError = studentSearch.query === query ? studentSearch.error : ''
  const hasSearchResults = globalSearch.trim().length > 0
  const search = (value: string) => {
    if (!value.trim()) return
    if (matchingPages[0]) navigate(matchingPages[0].path)
    else if (matchingStudents[0]) navigate(`/students?search=${encodeURIComponent(matchingStudents[0].name)}`)
    setGlobalSearch('')
  }

  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    {drawerOpen && <button className="drawer-scrim" aria-label="Close navigation" onClick={() => setDrawerOpen(false)} />}
    <aside className={`sidebar ${drawerOpen ? 'drawer-open' : ''}`}>
      <div className="brand"><img className="brand-logo" src="/ilmora-logo.jpeg" alt="Ilmora — Knowledge, Connected" /><div className="brand-mark"><img className="brand-emblem" src="/ilmora-emblem.png" alt="Ilmora emblem" /></div><div className="brand-copy"><strong>Ilmora</strong><span>ADMIN PORTAL</span></div><button className="drawer-close icon-button" aria-label="Close menu" onClick={() => setDrawerOpen(false)}><X size={19} /></button></div>
      <div className="school-label">SCHOOL MANAGEMENT</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map(({ label, path, icon: Icon }) => <NavLink key={path} to={path} onClick={() => setDrawerOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="school-card"><div className="school-avatar">S</div><div><strong>Springfield Academy</strong><span>Primary School</span></div><ChevronDown size={15} /></div>
        <div className="profile-card"><div className="avatar">AM</div><div className="profile-copy"><strong>Admin Manager</strong><span>Administrator</span></div><button className="icon-button logout-button" aria-label="Sign out (demo only)" title="Sign out (demo only)" onClick={() => window.alert('Sign-out is not connected in this frontend demo.')}><LogOut size={17} /></button></div>
      </div>
      <button className="collapse-button" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed(!collapsed)}><ChevronLeft size={16} /></button>
    </aside>
    <div className="main-column">
      <header className="topbar">
        <button className="mobile-menu icon-button" aria-label="Open navigation menu" onClick={() => setDrawerOpen(true)}><Menu size={21} /></button>
        <div className="breadcrumb"><span>Ilmora</span><span className="breadcrumb-divider">/</span><strong>{pageTitle}</strong></div>
        <div className="global-search-wrap"><label className="global-search"><Search size={17} /><input value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') search(globalSearch) }} placeholder="Search pages or students..." aria-label="Search pages or students" /><kbd>⌘ K</kbd></label>
          {hasSearchResults && <div className="global-search-results" role="listbox" aria-label="Search results">
            {searchError && <p role="alert">{searchError}</p>}
            {matchingPages.map((item) => <button key={item.path} onClick={() => { navigate(item.path); setGlobalSearch('') }}><item.icon size={15} /><span>{item.label}</span><small>Page</small></button>)}
            {matchingStudents.map((student) => <button key={student.id} onClick={() => { navigate(`/students?search=${encodeURIComponent(student.name)}`); setGlobalSearch('') }}><span className="search-result-avatar">{student.name.split(' ').map((part) => part[0]).join('')}</span><span>{student.name}<small>{student.admissionNo}</small></span><small>Student</small></button>)}
            {matchingPages.length === 0 && matchingStudents.length === 0 && <p>No matching pages or students.</p>}
          </div>}
        </div>
        <div className="topbar-right">
          <div className="notification-wrap"><button className="icon-button notification-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(!notificationsOpen)}><Bell size={19} /><i /></button>
            {notificationsOpen && <div className="notification-popover"><strong>Notifications</strong><p>Sports day reminder is ready to share.</p><span>Just now · Demo notification</span></div>}
          </div>
          <div className="top-avatar">AM</div><div className="top-user"><strong>Admin Manager</strong><span>School Admin</span></div>
        </div>
      </header>
      <main className="page-content"><Outlet /></main>
      <footer className="app-footer"><span>© 2026 Ilmora</span><span>Demo workspace · Sample data only</span></footer>
    </div>
  </div>
}
