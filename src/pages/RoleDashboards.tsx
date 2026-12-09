import { useEffect, useState, type ReactNode } from 'react'
import { Activity, ArrowRight, BookOpen, CalendarCheck2, CalendarDays, ClipboardCheck, GraduationCap, IndianRupee, Megaphone, NotebookTabs, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { getAnnouncements } from '../services/announcements'
import { getAttendance } from '../services/attendance'
import { getClasses } from '../services/classes'
import { getHomework } from '../services/homework'
import { useAuthUser } from '../services/auth'
import { getStudents } from '../services/students'
import { getTeachers } from '../services/teachers'
import type { Announcement, AttendanceRecord, ClassRoom, Homework, Student, Teacher } from '../types'
import './RolePages.css'

const today = () => new Date().toISOString().slice(0, 10)
const formatDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function GoogleSheetsNotice() {
  return <div className="data-notice"><span>CONNECTED DATA</span> Dashboard values are calculated from the current Google Sheets records.</div>
}

function LoadingPanel() {
  return <div className="role-dashboard-message" role="status">Loading your school data…</div>
}

function ErrorPanel({ error }: { error: string }) {
  return <div className="role-dashboard-message role-dashboard-error" role="alert"><strong>Could not load dashboard data</strong><span>{error}</span></div>
}

function Metric({ label, value, note, icon: Icon, tone }: { label: string; value: string; note: string; icon: typeof Users; tone: string }) {
  return <article className="role-metric"><span className={`role-metric-icon ${tone}`}><Icon size={19} /></span><div><span className="role-metric-label">{label}</span><strong>{value}</strong><small>{note}</small></div></article>
}

function EmptyPanel({ children }: { children: string }) {
  return <div className="role-empty-message">{children}</div>
}

function RoleSection({ title, description, children, action }: { title: string; description: string; children: ReactNode; action?: ReactNode }) {
  return <section className="panel role-section"><header className="role-section-heading"><div><h2>{title}</h2><p>{description}</p></div>{action}</header>{children}</section>
}

export function AdminDashboard() {
  const user = useAuthUser()
  const [todayLabel] = useState(() => new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }))
  const [data, setData] = useState<{ students: Student[]; teachers: Teacher[]; classes: ClassRoom[]; attendance: AttendanceRecord[]; homework: Homework[]; announcements: Announcement[] } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void Promise.all([getStudents(), getTeachers(), getClasses(), getAttendance(), getHomework(), getAnnouncements()])
      .then(([students, teachers, classes, attendance, homework, announcements]) => {
        if (active) setData({ students, teachers, classes, attendance, homework, announcements })
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'The school data request failed.') })
    return () => { active = false }
  }, [])

  if (error) return <div className="page-stack"><PageHeader title="Admin dashboard" description="Your school at a glance." /><ErrorPanel error={error} /></div>
  if (!data) return <div className="page-stack"><PageHeader title="Admin dashboard" description="Your school at a glance." /><LoadingPanel /></div>

  const activeStudents = data.students.filter((student) => student.status === 'Active')
  const activeTeachers = data.teachers.filter((teacher) => teacher.status === 'Active')
  const markedToday = data.attendance.filter((record) => record.date === today())
  const visibleAnnouncements = data.announcements.filter((item) => !item.archived)
  const announcements = visibleAnnouncements.slice(0, 4)
  const homework = data.homework.filter((item) => item.dueDate >= today()).slice(0, 4)

  return <div className="page-stack role-dashboard">
    <PageHeader title={`Welcome${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`} description="A current overview of the school records available to your administrator account." action={<div className="today-chip"><CalendarDays size={15} />{todayLabel}</div>} />
    <GoogleSheetsNotice />
    <section className="role-metrics-grid" aria-label="School overview">
      <Metric label="Active students" value={activeStudents.length.toLocaleString('en-IN')} note={`${data.students.length} student records`} icon={GraduationCap} tone="blue" />
      <Metric label="Active teachers" value={activeTeachers.length.toLocaleString('en-IN')} note={`${data.teachers.length} teacher records`} icon={Users} tone="violet" />
      <Metric label="Class sections" value={data.classes.length.toLocaleString('en-IN')} note="From the Classes sheet" icon={BookOpen} tone="amber" />
      <Metric label="Attendance marked today" value={`${markedToday.length} / ${activeStudents.length}`} note={markedToday.length ? `${markedToday.filter((item) => item.status === 'Present').length} marked present` : 'No attendance records for today'} icon={ClipboardCheck} tone="green" />
    </section>

    <div className="role-dashboard-grid">
      <RoleSection title="School management" description="Open the records and workflows available in this workspace.">
        <div className="role-link-grid">
          <Link to="/students"><GraduationCap size={17} /><span><strong>Students</strong><small>Student records and account linking</small></span><ArrowRight size={15} /></Link>
          <Link to="/teachers"><Users size={17} /><span><strong>Teachers</strong><small>Staff records and assignments</small></span><ArrowRight size={15} /></Link>
          <Link to="/classes"><BookOpen size={17} /><span><strong>Classes & sections</strong><small>{data.classes.length} configured sections</small></span><ArrowRight size={15} /></Link>
          <Link to="/attendance"><ClipboardCheck size={17} /><span><strong>Attendance</strong><small>Record and review daily attendance</small></span><ArrowRight size={15} /></Link>
          <Link to="/homework"><NotebookTabs size={17} /><span><strong>Homework</strong><small>{data.homework.length} saved assignments</small></span><ArrowRight size={15} /></Link>
          <Link to="/announcements"><Megaphone size={17} /><span><strong>Announcements</strong><small>{data.announcements.length} saved notices</small></span><ArrowRight size={15} /></Link>
        </div>
      </RoleSection>

      <RoleSection title="Recent announcements" description="Visible school notices from the connected sheet." action={<Link className="role-section-link" to="/announcements">View all <ArrowRight size={14} /></Link>}>
        {announcements.length ? <div className="role-record-list">{announcements.map((item) => <article key={item.id}><span className="role-list-icon"><Activity size={15} /></span><div><strong>{item.title}</strong><p>{item.message}</p><small>{formatDate(item.publishedDate)} · {item.audience}</small></div></article>)}</div> : <EmptyPanel>No active announcements are stored yet.</EmptyPanel>}
      </RoleSection>

      <RoleSection title="Homework due" description="Assignments with a due date today or later." action={<Link className="role-section-link" to="/homework">View all <ArrowRight size={14} /></Link>}>
        {homework.length ? <div className="role-record-list">{homework.map((item) => <article key={item.id}><span className="role-list-icon role-icon-amber"><NotebookTabs size={15} /></span><div><strong>{item.title}</strong><p>{item.className} · {item.subject}</p><small>Due {formatDate(item.dueDate)}</small></div></article>)}</div> : <EmptyPanel>No upcoming homework assignments are stored.</EmptyPanel>}
      </RoleSection>

      <RoleSection title="Modules awaiting school data" description="These areas are not represented in the current spreadsheet schema.">
        <div className="role-module-status"><div><CalendarCheck2 size={17} /><span><strong>Exams & results</strong><small>No examination or marks records are configured.</small></span></div><div><IndianRupee size={17} /><span><strong>Fees</strong><small>No fee records are configured.</small></span></div><div><CalendarDays size={17} /><span><strong>Timetable</strong><small>No timetable records are configured.</small></span></div></div>
      </RoleSection>
    </div>
  </div>
}

export function TeacherDashboard() {
  const user = useAuthUser()
  const [data, setData] = useState<{ teacher: Teacher | null; classes: ClassRoom[]; students: Student[]; attendance: AttendanceRecord[]; homework: Homework[]; announcements: Announcement[] } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void Promise.all([getTeachers(), getClasses(), getStudents(), getAttendance(), getHomework(), getAnnouncements()])
      .then(([teachers, classes, students, attendance, homework, announcements]) => {
        if (active) setData({ teacher: teachers[0] ?? null, classes, students, attendance, homework, announcements })
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'The class data request failed.') })
    return () => { active = false }
  }, [])

  if (error) return <div className="page-stack"><PageHeader title="Teacher dashboard" description="Your assigned school work." /><ErrorPanel error={error} /></div>
  if (!data) return <div className="page-stack"><PageHeader title="Teacher dashboard" description="Your assigned school work." /><LoadingPanel /></div>

  const markedToday = data.attendance.filter((record) => record.date === today())
  const announcements = data.announcements.filter((item) => !item.archived).slice(0, 3)

  return <div className="page-stack role-dashboard">
    <PageHeader title={`Welcome${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`} description={data.teacher ? `${data.teacher.name} · Assigned class workspace` : 'Your assigned class workspace'} />
    <GoogleSheetsNotice />
    <section className="role-metrics-grid" aria-label="Teacher overview">
      <Metric label="Assigned classes" value={data.classes.length.toLocaleString('en-IN')} note="Verified from school assignments" icon={BookOpen} tone="blue" />
      <Metric label="Active students" value={data.students.length.toLocaleString('en-IN')} note="Only students in your assigned classes" icon={GraduationCap} tone="violet" />
      <Metric label="Attendance marked today" value={markedToday.length.toLocaleString('en-IN')} note="For your assigned students" icon={ClipboardCheck} tone="green" />
      <Metric label="Saved homework" value={data.homework.length.toLocaleString('en-IN')} note="Visible for your assigned classes" icon={NotebookTabs} tone="amber" />
    </section>
    <div className="role-dashboard-grid">
      <RoleSection title="Your classes" description="Class assignments confirmed by the school." action={<Link className="role-section-link" to="/teacher/attendance">Take attendance <ArrowRight size={14} /></Link>}>
        {data.classes.length ? <div className="role-class-list">{data.classes.map((room) => <article key={room.id}><span className="role-list-icon"><BookOpen size={15} /></span><div><strong>{room.className} · Section {room.section}</strong><small>{data.students.filter((student) => student.className === room.className && student.section === room.section).length} active students · {room.subjects.join(', ') || 'No subjects listed'}</small></div></article>)}</div> : <EmptyPanel>No class assignments are linked to your teacher record.</EmptyPanel>}
      </RoleSection>
      <RoleSection title="Today's timetable" description="Daily schedule for your assigned teaching." >
        <EmptyPanel>No timetable records are configured in the current Google Sheets schema.</EmptyPanel>
      </RoleSection>
      <RoleSection title="Homework" description="Assignments currently available to your assigned classes." action={<Link className="role-section-link" to="/teacher/homework">Manage homework <ArrowRight size={14} /></Link>}>
        {data.homework.length ? <div className="role-record-list">{data.homework.slice(0, 4).map((item) => <article key={item.id}><span className="role-list-icon role-icon-amber"><NotebookTabs size={15} /></span><div><strong>{item.title}</strong><p>{item.className} · {item.subject}</p><small>Due {formatDate(item.dueDate)}</small></div></article>)}</div> : <EmptyPanel>No homework assignments are stored for your classes.</EmptyPanel>}
      </RoleSection>
      <RoleSection title="Announcements" description="School notices visible to your assigned role and classes.">
        {announcements.length ? <div className="role-record-list">{announcements.map((item) => <article key={item.id}><span className="role-list-icon"><Megaphone size={15} /></span><div><strong>{item.title}</strong><p>{item.message}</p><small>{item.audience} · {formatDate(item.publishedDate)}</small></div></article>)}</div> : <EmptyPanel>No announcements are available to your account.</EmptyPanel>}
      </RoleSection>
      <RoleSection title="Student marks" description="Academic marks are not enabled in the current data model.">
        <EmptyPanel>No examinations or marks records are configured yet.</EmptyPanel>
      </RoleSection>
    </div>
  </div>
}

export function StudentDashboard() {
  const user = useAuthUser()
  const [data, setData] = useState<{ student: Student | null; attendance: AttendanceRecord[]; homework: Homework[]; announcements: Announcement[] } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    void Promise.all([getStudents(), getAttendance(), getHomework(), getAnnouncements()])
      .then(([students, attendance, homework, announcements]) => {
        if (active) setData({ student: students[0] ?? null, attendance, homework, announcements })
      })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Your student data request failed.') })
    return () => { active = false }
  }, [])

  if (error) return <div className="page-stack"><PageHeader title="Student portal" description="Your personal school information." /><ErrorPanel error={error} /></div>
  if (!data) return <div className="page-stack"><PageHeader title="Student portal" description="Your personal school information." /><LoadingPanel /></div>

  const student = data.student
  const presentDays = data.attendance.filter((record) => record.status === 'Present').length
  const attendanceValue = data.attendance.length ? `${Math.round(presentDays / data.attendance.length * 100)}%` : '—'
  const visibleAnnouncements = data.announcements.filter((item) => !item.archived)
  const announcements = visibleAnnouncements.slice(0, 4)

  return <div className="page-stack role-dashboard">
    <PageHeader title={`Welcome${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`} description="Your personal school information, visible only to your linked account." />
    <GoogleSheetsNotice />
    {student && <section className="role-student-profile"><span className="role-student-avatar">{student.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()}</span><div><span>STUDENT PROFILE</span><h2>{student.name}</h2><p>{student.admissionNo} · {student.className} · Section {student.section}</p></div></section>}
    <section className="role-metrics-grid" aria-label="Student overview">
      <Metric label="Attendance" value={attendanceValue} note={`${presentDays} present out of ${data.attendance.length} recorded days`} icon={ClipboardCheck} tone="green" />
      <Metric label="Homework" value={data.homework.length.toLocaleString('en-IN')} note="Assignments for your class" icon={NotebookTabs} tone="blue" />
      <Metric label="Announcements" value={visibleAnnouncements.length.toLocaleString('en-IN')} note="Visible to your account" icon={Megaphone} tone="violet" />
      <Metric label="Class" value={student ? `${student.className} · ${student.section}` : '—'} note="From your linked student record" icon={BookOpen} tone="amber" />
    </section>
    <div className="role-dashboard-grid">
      <RoleSection title="Homework and assignments" description="Assignments associated with your class.">
        {data.homework.length ? <div className="role-record-list">{data.homework.map((item) => <article key={item.id}><span className="role-list-icon role-icon-amber"><NotebookTabs size={15} /></span><div><strong>{item.title}</strong><p>{item.instructions}</p><small>{item.subject} · Due {formatDate(item.dueDate)}</small></div></article>)}</div> : <EmptyPanel>No homework assignments are available for your class.</EmptyPanel>}
      </RoleSection>
      <RoleSection title="Announcements" description="School notices visible to your class.">
        {announcements.length ? <div className="role-record-list">{announcements.map((item) => <article key={item.id}><span className="role-list-icon"><Megaphone size={15} /></span><div><strong>{item.title}</strong><p>{item.message}</p><small>{item.audience} · {formatDate(item.publishedDate)}</small></div></article>)}</div> : <EmptyPanel>No announcements are available to your account.</EmptyPanel>}
      </RoleSection>
      <RoleSection title="Today's timetable" description="Your class schedule for today.">
        <EmptyPanel>No timetable records are configured yet.</EmptyPanel>
      </RoleSection>
      <RoleSection title="Exams and results" description="Examination schedules and marks.">
        <EmptyPanel>No examination or result records are configured yet.</EmptyPanel>
      </RoleSection>
      <RoleSection title="Fee information" description="Fee records available to your account.">
        <EmptyPanel>No fee records are configured yet.</EmptyPanel>
      </RoleSection>
      <RoleSection title="Attendance history" description="Attendance records linked to your student profile.">
        {data.attendance.length ? <div className="role-class-list">{data.attendance.slice(-5).reverse().map((record) => <article key={`${record.date}-${record.studentId}`}><span className="role-list-icon"><CalendarCheck2 size={15} /></span><div><strong>{formatDate(record.date)}</strong><small>{record.status}</small></div></article>)}</div> : <EmptyPanel>No attendance has been recorded for your profile.</EmptyPanel>}
      </RoleSection>
    </div>
  </div>
}
