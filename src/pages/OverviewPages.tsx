import { useEffect, useState } from 'react'
import { CalendarDays, FileDown, School, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react'
import { getAttendance } from '../services/attendance'
import { getHomework } from '../services/homework'
import { getStudents } from '../services/students'
import { useAuthUser } from '../services/auth'
import type { AttendanceRecord, Homework, Student } from '../types'
import { Badge, EmptyState, Field, PageHeader } from '../components/ui'

const dateKey = (date: Date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return localDate.toISOString().slice(0, 10)
}

const initialDateRange = () => {
  const end = new Date()
  const start = new Date(end)
  start.setDate(start.getDate() - 30)
  return { from: dateKey(start), to: dateKey(end) }
}

export function TimetablePage() {
  return <div className="page-stack">
    <PageHeader title="Timetable" description="Class schedules will appear here when the school timetable data source is configured." />
    <section className="panel"><EmptyState title="No timetable records configured" description="The current Google Sheets schema has no timetable collection. No sample schedule is shown as real school information." /></section>
  </div>
}

export function ReportsPage() {
  const dates = initialDateRange()
  const [from, setFrom] = useState(dates.from)
  const [to, setTo] = useState(dates.to)
  const [data, setData] = useState<{ attendance: AttendanceRecord[]; students: Student[]; homework: Homework[] } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void Promise.all([getAttendance(), getStudents(), getHomework()])
      .then(([attendance, students, homework]) => {
        if (active) setData({ attendance, students, homework })
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Could not load report data from Google Sheets.') })
    return () => { active = false }
  }, [])

  if (error) return <div className="page-stack"><PageHeader title="Reports" description="Review attendance, enrolment, and homework data from the school sheets." /><div className="data-notice data-error" role="alert"><span>DATA ERROR</span>{error}</div></div>
  if (!data) return <div className="page-stack"><PageHeader title="Reports" description="Review attendance, enrolment, and homework data from the school sheets." /><div className="role-dashboard-message" role="status">Loading report data…</div></div>

  const attendance = data.attendance.filter((item) => item.date >= from && item.date <= to)
  const present = attendance.filter((item) => item.status === 'Present').length
  const activeStudents = data.students.filter((student) => student.status === 'Active')
  const homeworkTotals = data.homework.reduce((totals, item) => ({
    submitted: totals.submitted + item.submitted,
    total: totals.total + item.total,
  }), { submitted: 0, total: 0 })
  const completionRate = homeworkTotals.total ? Math.round(homeworkTotals.submitted / homeworkTotals.total * 100) : null
  const sections = Array.from(activeStudents.reduce((grouped, student) => {
    const key = `${student.className}|${student.section}`
    grouped.set(key, { className: student.className, section: student.section, count: (grouped.get(key)?.count ?? 0) + 1 })
    return grouped
  }, new Map<string, { className: string; section: string; count: number }>()).values())
  const maxSectionCount = Math.max(1, ...sections.map((section) => section.count))

  const exportCsv = () => {
    const rows = [
      ['Ilmora report', 'Value'],
      ['Date range', `${from} to ${to}`],
      ['Attendance records in range', String(attendance.length)],
      ['Present records in range', String(present)],
      ['Active students', String(activeStudents.length)],
      ['Homework submissions', completionRate === null ? 'No submission data' : `${homeworkTotals.submitted}/${homeworkTotals.total} (${completionRate}%)`],
      ['Class section', 'Active students'],
      ...sections.map((section) => [`${section.className} · ${section.section}`, String(section.count)]),
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `ilmora-report-${from}-to-${to}.csv`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return <div className="page-stack">
    <PageHeader title="Reports" description="Review attendance, enrolment, and homework data from the school sheets." action={<button className="button button-primary" onClick={exportCsv}><FileDown size={16} /> Export CSV</button>} />
    <div className="data-notice"><span>CONNECTED DATA</span> Report totals are calculated from current Google Sheets records; unavailable data is left empty.</div>
    <section className="panel report-filter"><SlidersHorizontal size={17} /><strong>Date range</strong><Field label="From"><input type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} /></Field><span className="range-separator">to</span><Field label="To"><input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} /></Field><span className="filter-hint">Filters attendance</span></section>
    <div className="report-stat-grid"><article className="report-stat"><div className="report-stat-icon green"><School size={18} /></div><span>Attendance records in range</span><strong>{attendance.length}</strong><small>{present} marked present</small></article><article className="report-stat"><div className="report-stat-icon blue"><UserRound size={18} /></div><span>Active students</span><strong>{activeStudents.length}</strong><small>From the Students sheet</small></article><article className="report-stat"><div className="report-stat-icon amber"><CalendarDays size={18} /></div><span>Homework completion</span><strong>{completionRate === null ? '—' : `${completionRate}%`}</strong><small>{completionRate === null ? 'No submission totals are recorded' : `${homeworkTotals.submitted} of ${homeworkTotals.total} submitted`}</small></article></div>
    <section className="panel report-distribution"><div className="panel-heading"><div><h2>Active students by class section</h2><p>Counts are calculated from active student records.</p></div><Badge tone="blue">{activeStudents.length} students</Badge></div>{sections.length ? <div className="distribution-list">{sections.map((section) => <div className="distribution-row" key={`${section.className}|${section.section}`}><div><strong>{section.className} · {section.section}</strong><span>{section.count} students</span></div><div className="distribution-track"><i style={{ width: `${section.count / maxSectionCount * 100}%` }} /></div><span className="distribution-number">{section.count}</span></div>)}</div> : <EmptyState title="No active student records" description="Class distribution will appear after active student records are added." />}</section>
  </div>
}

export function SettingsPage() {
  const user = useAuthUser()
  return <div className="page-stack">
    <PageHeader title="Settings" description="Review the signed-in administrator account and current data configuration." />
    <div className="data-notice"><span>CONFIGURATION</span> School settings are not stored in the current Google Sheets schema, so no unsaved demo controls are shown.</div>
    <div className="settings-layout">
      <section className="panel settings-section"><div className="settings-section-head"><div className="settings-section-icon"><UserRound size={18} /></div><div><h2>Signed-in account</h2><p>Identity verified through Google OAuth</p></div></div><div className="settings-fields"><div className="workspace-detail"><span>Name</span><strong>{user?.name || 'Not provided'}</strong></div><div className="workspace-detail"><span>Email</span><strong>{user?.email || 'Not available'}</strong></div><div className="workspace-detail"><span>Role</span><Badge tone="blue">{user?.role ?? 'Unassigned'}</Badge></div></div></section>
      <section className="panel settings-section"><div className="settings-section-head"><div className="settings-section-icon"><ShieldCheck size={18} /></div><div><h2>Access and data</h2><p>Server-enforced school permissions</p></div></div><div className="settings-fields"><p className="settings-helper">Role assignments are stored in the private Users sheet. Admin and teacher invitation codes are configured only in the server environment and are never returned to the browser.</p><p className="settings-helper">Student access depends on an administrator linking the student's verified Google email to the correct student record.</p></div></section>
    </div>
  </div>
}
