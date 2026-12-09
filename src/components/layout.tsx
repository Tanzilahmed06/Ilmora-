import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, Bell, BookOpen, CalendarDays, ChartNoAxesCombined, ChevronDown, ChevronLeft,
  ClipboardCheck, GraduationCap, LayoutDashboard, LogOut, Menu, Search, Settings, Users, X,
} from 'lucide-react'
import { useAuthUser } from '../services/auth'
import { getStudents } from '../services/students'

const adminNavigation = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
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

const teacherNavigation = [
  { label: 'Dashboard', path: '/teacher/dashboard', icon: LayoutDashboard },
  { label: 'Attendance', path: '/teacher/attendance', icon: ClipboardCheck },
  { label: 'Homework', path: '/teacher/homework', icon: CalendarDays },
]

const studentNavigation = [
  { label: 'My dashboard', path: '/student/dashboard', icon: LayoutDashboard },
]

export function AppLayout() {
  const [currentYear] = useState(() => new Date().getFullYear())
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [globalSearch, setGlobalSearch] = useState('')
  const [logoutError, setLogoutError] = useState('')
  const [studentSearch, setStudentSearch] = useState<{ query: string; results: Awaited<ReturnType<typeof getStudents>>; error: string }>({ query: '', results: [], error: '' })
  const user = useAuthUser()
  const navigation = user?.role === 'Teacher' ? teacherNavigation : user?.role === 'Student' ? studentNavigation : adminNavigation
  const titles: Record<string, string> = Object.fromEntries(navigation.map((item) => [item.path, item.label]))
  const location = useLocation()
  const navigate = useNavigate()
  const displayName = user?.name || user?.email || 'School user'
  const initials = displayName.split(/[.\s@_-]+/).filter(Boolean).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
  const pageTitle = titles[location.pathname] ?? 'Dashboard'
  const matchingPages = navigation.filter((item) => item.label.toLowerCase().includes(globalSearch.trim().toLowerCase()))
  useEffect(() => {
    const query = globalSearch.trim().toLowerCase()
    let active = true
    if (query.length < 2 || user?.role !== 'Admin') return () => { active = false }
    void getStudents()
      .then((students) => {
        if (active) setStudentSearch({ query, results: students.filter((student) => `${student.name} ${student.admissionNo}`.toLowerCase().includes(query)).slice(0, 3), error: '' })
      })
      .catch((reason: unknown) => { if (active) setStudentSearch({ query, results: [], error: reason instanceof Error ? reason.message : 'Student search failed.' }) })
    return () => { active = false }
  }, [globalSearch, user?.role])
  const query = globalSearch.trim().toLowerCase()
  const matchingStudents = query.length >= 2 && studentSearch.query === query ? studentSearch.results : []
  const searchError = studentSearch.query === query ? studentSearch.error : ''
  const hasSearchResults = globalSearch.trim().length > 0
  const search = (value: string) => {
    if (!value.trim()) return
    if (matchingPages[0]) navigate(matchingPages[0].path)
    else if (matchingStudents[0] && user?.role === 'Admin') navigate(`/students?search=${encodeURIComponent(matchingStudents[0].name)}`)
    setGlobalSearch('')
  }
  const signOut = async () => {
    setLogoutError('')
    try {
      const response = await fetch('/auth/logout', { method: 'POST' })
      if (!response.ok) throw new Error('Sign-out request failed.')
      navigate('/login', { replace: true })
    } catch {
      setLogoutError('Could not sign out. Please check the server and try again.')
    }
  }

  return <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
    {drawerOpen && <button className="drawer-scrim" aria-label="Close navigation" onClick={() => setDrawerOpen(false)} />}
    <aside className={`sidebar ${drawerOpen ? 'drawer-open' : ''}`}>
      <div className="brand"><img className="brand-logo" src="/ilmora-logo.jpeg" alt="Ilmora — Knowledge, Connected" /><div className="brand-mark"><img className="brand-emblem" src="/ilmora-emblem.png" alt="Ilmora emblem" /></div><div className="brand-copy"><strong>Ilmora</strong><span>{user?.role?.toUpperCase() ?? 'SCHOOL'} PORTAL</span></div><button className="drawer-close icon-button" aria-label="Close menu" onClick={() => setDrawerOpen(false)}><X size={19} /></button></div>
      <div className="school-label">SCHOOL MANAGEMENT</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navigation.map(({ label, path, icon: Icon }) => <NavLink key={path} to={path} onClick={() => setDrawerOpen(false)} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={18} /><span>{label}</span></NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="school-card"><div className="school-avatar">I</div><div><strong>Ilmora school workspace</strong><span>Role-restricted portal</span></div><ChevronDown size={15} /></div>
        <div className="profile-card"><div className="avatar">{user?.picture ? <img src={user.picture} alt="" /> : initials}</div><div className="profile-copy"><strong>{displayName}</strong><span>{user?.email}</span></div><button className="icon-button logout-button" aria-label="Sign out" title="Sign out" onClick={() => void signOut()}><LogOut size={17} /></button></div>
        {logoutError && <p className="logout-error" role="alert">{logoutError}</p>}
      </div>
      <button className="collapse-button" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} onClick={() => setCollapsed(!collapsed)}><ChevronLeft size={16} /></button>
    </aside>
    <div className="main-column">
      <header className="topbar">
        <button className="mobile-menu icon-button" aria-label="Open navigation menu" onClick={() => setDrawerOpen(true)}><Menu size={21} /></button>
        <div className="breadcrumb"><span>Ilmora</span><span className="breadcrumb-divider">/</span><strong>{pageTitle}</strong></div>
        <div className="global-search-wrap"><label className="global-search"><Search size={17} /><input value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') search(globalSearch) }} placeholder={user?.role === 'Admin' ? 'Search pages or students...' : 'Search pages...'} aria-label={user?.role === 'Admin' ? 'Search pages or students' : 'Search pages'} /><kbd>⌘ K</kbd></label>
          {hasSearchResults && <div className="global-search-results" role="listbox" aria-label="Search results">
            {searchError && <p role="alert">{searchError}</p>}
            {matchingPages.map((item) => <button key={item.path} onClick={() => { navigate(item.path); setGlobalSearch('') }}><item.icon size={15} /><span>{item.label}</span><small>Page</small></button>)}
            {matchingStudents.map((student) => <button key={student.id} onClick={() => { navigate(`/students?search=${encodeURIComponent(student.name)}`); setGlobalSearch('') }}><span className="search-result-avatar">{student.name.split(' ').map((part) => part[0]).join('')}</span><span>{student.name}<small>{student.admissionNo}</small></span><small>Student</small></button>)}
            {matchingPages.length === 0 && matchingStudents.length === 0 && <p>No matching pages or students.</p>}
          </div>}
        </div>
        <div className="topbar-right">
          <div className="notification-wrap"><button className="icon-button notification-button" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen(!notificationsOpen)}><Bell size={19} /></button>
            {notificationsOpen && <div className="notification-popover"><strong>Notifications</strong><p>No notifications are available yet.</p></div>}
          </div>
          <div className="top-avatar">{user?.picture ? <img src={user.picture} alt="" /> : initials}</div><div className="top-user"><strong>{displayName}</strong><span>{user?.email}</span></div>
        </div>
      </header>
      <main className="page-content"><Outlet /></main>
      <footer className="app-footer"><span>© {currentYear} Ilmora</span><span>Google Sheets · {user?.role ?? 'School'} portal</span></footer>
    </div>
  </div>
}
