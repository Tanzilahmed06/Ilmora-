import { useEffect, useState } from 'react'
import { Download, SlidersHorizontal, CalendarDays, Check, School, UserRound, Bell, Palette, FileDown } from 'lucide-react'
import { demoClasses, demoHomework } from '../data/demo'
import { getAttendance } from '../services/attendance'
import type { AttendanceRecord } from '../types'
import { Badge, Button, Field, PageHeader } from '../components/ui'

export function TimetablePage() {
  const [selectedClass, setSelectedClass] = useState('Grade 3A')
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  const periods = [
    { time: '8:30 – 9:15', label: 'Period 1' },
    { time: '9:15 – 10:00', label: 'Period 2' },
    { time: '10:00 – 10:20', label: 'Break' },
    { time: '10:20 – 11:05', label: 'Period 3' },
    { time: '11:05 – 11:50', label: 'Period 4' },
    { time: '11:50 – 12:30', label: 'Lunch' },
    { time: '12:30 – 1:15', label: 'Period 5' },
    { time: '1:15 – 2:00', label: 'Period 6' },
  ]
  const teachers = ['Anjali Desai', 'Rahul Menon', 'Pooja Kulkarni', 'Meera Nair', 'Nikhil Jain']
  const subjects = [
    ['Mathematics', 'English', 'Break', 'Science', 'Hindi', 'Lunch', 'Social Studies', 'Art'],
    ['English', 'Mathematics', 'Break', 'Hindi', 'Science', 'Lunch', 'Art', 'Physical Education'],
    ['Science', 'Social Studies', 'Break', 'Mathematics', 'English', 'Lunch', 'Hindi', 'Library'],
    ['Hindi', 'Science', 'Break', 'Social Studies', 'Mathematics', 'Lunch', 'English', 'Music'],
    ['Social Studies', 'Hindi', 'Break', 'English', 'Mathematics', 'Lunch', 'Science', 'Physical Education'],
  ]
  const colors: Record<string, string> = { Mathematics: 'math', English: 'english', Science: 'science', Hindi: 'hindi', 'Social Studies': 'social', Art: 'art', 'Physical Education': 'pe', Library: 'library', Music: 'music' }
  return <div className="page-stack">
    <PageHeader title="Timetable" description="A clear weekly view of lessons, teachers, and school breaks." action={<Button variant="secondary" onClick={() => window.print()}><Download size={15} /> Print timetable</Button>} />
    <section className="panel timetable-toolbar"><div><span className="eyebrow">ACADEMIC YEAR 2026–2027</span><strong>Weekly class timetable</strong></div><Field label="Choose class"><select value={selectedClass} onChange={(event) => setSelectedClass(event.target.value)}>{demoClasses.map((room) => <option key={room.id}>{room.className.replace('Grade ', 'Grade ')}{room.section}</option>)}</select></Field></section>
    <section className="panel timetable-panel"><div className="timetable-scroll"><table className="timetable"><thead><tr><th>Period</th>{days.map((day) => <th key={day}>{day}</th>)}</tr></thead><tbody>{periods.map((period, periodIndex) => <tr key={period.time}><th><strong>{period.label}</strong><span>{period.time}</span></th>{days.map((day, dayIndex) => {
      const subject = subjects[dayIndex][periodIndex]
      return <td key={day}>{subject === 'Break' || subject === 'Lunch' ? <div className="break-cell">{subject === 'Break' ? '☕' : '◷'} {subject}</div> : <div className={`lesson-cell ${colors[subject]}`}><strong>{subject}</strong><span>{teachers[(dayIndex + periodIndex) % teachers.length]}</span><small>{selectedClass}</small></div>}</td>
    })}</tr>)}</tbody></table></div><div className="table-footer"><span>Sample weekly schedule · Times and assignments are illustrative.</span><span>School day: 8:30 AM – 2:00 PM</span></div></section>
    <div className="schedule-note"><CalendarDays size={16} /><span>Schedule changes should be confirmed with the school office. This timetable is sample content for the UI demonstration.</span></div>
  </div>
}

export function ReportsPage() {
  const [from, setFrom] = useState('2026-11-01')
  const [to, setTo] = useState('2026-12-01')
  const [allAttendance, setAllAttendance] = useState<AttendanceRecord[]>([])
  const [error, setError] = useState('')
  useEffect(() => { void getAttendance().then(setAllAttendance).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not load attendance from Google Sheets.')) }, [])
  const attendance = allAttendance.filter((item) => item.date >= from && item.date <= to)
  const present = attendance.filter((item) => item.status === 'Present').length
  const studentCount = demoClasses.reduce((sum, item) => sum + item.count, 0)
  const completionRate = Math.round(demoHomework.reduce((sum, item) => sum + item.submitted / item.total, 0) / demoHomework.length * 100)
  const exportCsv = () => {
    const rows = [
      ['Ilmora report', 'Value'],
      ['Date range', `${from} to ${to}`],
      ['Student distribution', 'Students'],
      ...gradesSummary,
      ['Attendance records in range', String(attendance.length)],
      ['Present records in range', String(present)],
      ['Homework completion (sample)', `${completionRate}%`],
    ]
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url; link.download = `schoolsphere-report-${from}-to-${to}.csv`; link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return <div className="page-stack">
    <PageHeader title="Reports" description="A quick overview of attendance, class distribution, and homework activity." action={<Button onClick={exportCsv}><FileDown size={16} /> Export CSV</Button>} />
    {error && <div className="data-notice data-error" role="alert"><span>DATA ERROR</span>{error}</div>}
    <div className="data-notice"><span>MIXED DATA</span> Attendance is from Google Sheets; class distribution and homework figures remain illustrative.</div>
    <section className="panel report-filter"><SlidersHorizontal size={17} /><strong>Date range</strong><Field label="From"><input type="date" value={from} max={to} onChange={(event) => setFrom(event.target.value)} /></Field><span className="range-separator">to</span><Field label="To"><input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} /></Field><span className="filter-hint">Updates attendance counts</span></section>
    <div className="report-stat-grid"><article className="report-stat"><div className="report-stat-icon green"><Check size={18} /></div><span>Attendance records in range</span><strong>{attendance.length}</strong><small>{present} marked present in this session</small></article><article className="report-stat"><div className="report-stat-icon blue"><School size={18} /></div><span>Students across grades</span><strong>{studentCount}</strong><small>10 sample class sections</small></article><article className="report-stat"><div className="report-stat-icon amber"><CalendarDays size={18} /></div><span>Homework completion</span><strong>{completionRate}%</strong><small>Based on sample assignments</small></article></div>
    <section className="panel report-distribution"><div className="panel-heading"><div><h2>Student distribution by class</h2><p>Enrolment across the five primary grades</p></div><Badge tone="blue">{studentCount} students</Badge></div><div className="distribution-list">{gradesSummary.map(([grade, value]) => { const count = Number(value); return <div className="distribution-row" key={grade}><div><strong>{grade}</strong><span>{count} students</span></div><div className="distribution-track"><i style={{ width: `${count / 64 * 100}%` }} /></div><span className="distribution-number">{Math.round(count / studentCount * 100)}%</span></div> })}</div></section>
    <section className="report-note"><UserRound size={17} /><p><strong>Data boundaries</strong><span>Attendance reflects records stored in Google Sheets. Distribution and homework figures are still demonstration-only sample records.</span></p></section>
  </div>
}

const gradesSummary = demoClasses.reduce<[string, number][]>((summary, room) => {
  const existing = summary.find(([grade]) => grade === room.className)
  if (existing) existing[1] += room.count
  else summary.push([room.className, room.count])
  return summary
}, [])

export function SettingsPage() {
  const [saved, setSaved] = useState(false)
  const [notifications, setNotifications] = useState({ announcements: true, attendance: true, homework: false })
  const [density, setDensity] = useState('Comfortable')
  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSaved(true)
    window.setTimeout(() => setSaved(false), 3500)
  }
  return <div className="page-stack">
    <PageHeader title="Settings" description="Manage school details and your preferences for this demo workspace." />
    <div className="settings-layout">
      <form className="settings-main" onSubmit={handleSave}>
        <section className="panel settings-section"><div className="settings-section-head"><div className="settings-section-icon"><School size={18} /></div><div><h2>School information</h2><p>Basic details about your school</p></div></div><div className="settings-fields"><Field label="School name"><input name="schoolName" required defaultValue="Springfield Academy" /></Field><div className="form-row"><Field label="School type"><select defaultValue="Primary School"><option>Primary School</option><option>Elementary School</option></select></Field><Field label="Academic year"><select defaultValue="2026–2027"><option>2026–2027</option><option>2025–2026</option></select></Field></div><Field label="School address"><textarea name="address" rows={2} defaultValue="42 Oak Avenue, Springfield" /></Field></div></section>
        <section className="panel settings-section"><div className="settings-section-head"><div className="settings-section-icon"><UserRound size={18} /></div><div><h2>Profile settings</h2><p>Update your administrator profile details</p></div></div><div className="settings-fields"><div className="form-row"><Field label="Full name"><input required defaultValue="Admin Manager" /></Field><Field label="Role"><input disabled value="School Administrator" readOnly /></Field></div><Field label="Email address"><input type="email" required defaultValue="admin@springfield.demo" /></Field></div></section>
        <section className="panel settings-section"><div className="settings-section-head"><div className="settings-section-icon"><Bell size={18} /></div><div><h2>Notification preferences</h2><p>Choose which demo notifications you see</p></div></div><div className="preference-list">{([
          ['announcements', 'School announcements', 'Updates published for your school'],
          ['attendance', 'Attendance reminders', 'Daily attendance recording reminders'],
          ['homework', 'Homework updates', 'New assignments and submission activity'],
        ] as const).map(([key, title, caption]) => <label className="preference-row" key={key}><span><strong>{title}</strong><small>{caption}</small></span><input type="checkbox" checked={notifications[key]} onChange={(event) => setNotifications((current) => ({ ...current, [key]: event.target.checked }))} /></label>)}</div></section>
        <section className="panel settings-section"><div className="settings-section-head"><div className="settings-section-icon"><Palette size={18} /></div><div><h2>Appearance</h2><p>Adjust how the workspace is displayed</p></div></div><div className="settings-fields"><Field label="Display density"><select value={density} onChange={(event) => { setDensity(event.target.value); document.documentElement.dataset.density = event.target.value.toLowerCase() }}><option>Comfortable</option><option>Compact</option></select></Field><p className="settings-helper">Your appearance choice applies to this page session only.</p></div></section>
        <div className="settings-save-row">{saved && <span className="inline-success"><Check size={15} /> Settings updated for this session.</span>}<Button type="submit"><Check size={16} /> Save settings</Button></div>
      </form>
      <aside className="settings-aside"><div className="panel workspace-card"><span className="workspace-label">CURRENT WORKSPACE</span><div className="workspace-mark"><School size={22} /></div><h3>Springfield Academy</h3><p>Primary School · Demo</p><div className="workspace-divider" /><div className="workspace-detail"><span>Academic year</span><strong>2026–2027</strong></div><div className="workspace-detail"><span>Data mode</span><Badge tone="warning">Sample only</Badge></div></div><div className="settings-disclaimer"><strong>Frontend demo</strong><p>These controls do not connect to a real school account. Changes are temporary and remain in this session only.</p></div></aside>
    </div>
  </div>
}
