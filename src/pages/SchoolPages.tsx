import { useEffect, useMemo, useState } from 'react'
import { Archive, CalendarDays, Check, ClipboardCheck, Clock3, Eye, FileText, Plus, Search, Send, UserCheck, X } from 'lucide-react'
import { getStudents } from '../services/students'
import { archiveAnnouncement, getAnnouncements, saveAnnouncement } from '../services/announcements'
import { getAttendance, saveAttendance } from '../services/attendance'
import { getHomework, saveHomework } from '../services/homework'
import { getClasses } from '../services/classes'
import type { Announcement, AttendanceRecord, AttendanceStatus, ClassRoom, Homework, Student } from '../types'
import { Badge, Button, EmptyState, Field, FormActions, Modal, PageHeader } from '../components/ui'

const grades = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5']
const today = () => new Date().toISOString().slice(0, 10)
const statusesFor = (records: AttendanceRecord[], students: Student[], date: string, grade: string, section: string): Record<string, AttendanceStatus> => {
  const saved = records.filter((record) => record.date === date)
  const savedByStudent = Object.fromEntries(saved.map((record) => [record.studentId, record.status]))
  return Object.fromEntries(students.filter((student) => student.className === grade && student.section === section && student.status === 'Active')
    .map((student) => [student.id, savedByStudent[student.id] ?? 'Present']))
}

export function AttendancePage() {
  const [date, setDate] = useState(today())
  const [selectedClassKey, setSelectedClassKey] = useState('')
  const [students, setStudents] = useState<Student[]>([])
  const [records, setRecords] = useState<AttendanceRecord[]>([])
  const [attendanceInput, setAttendanceInput] = useState<{ filter: string; statuses: Record<string, AttendanceStatus> }>({ filter: '', statuses: {} })
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const classOptions = useMemo(() => Array.from(new Map(students
    .filter((student) => student.status === 'Active')
    .map((student) => [`${student.className}|${student.section}`, { className: student.className, section: student.section }])).values()), [students])
  const selectedClass = classOptions.find((item) => `${item.className}|${item.section}` === selectedClassKey) ?? classOptions[0]
  const grade = selectedClass?.className ?? ''
  const section = selectedClass?.section ?? ''
  const roster = useMemo(() => students.filter((student) => student.className === grade && student.section === section && student.status === 'Active'), [students, grade, section])
  const filter = `${date}|${grade}|${section}`
  const statuses = attendanceInput.filter === filter ? attendanceInput.statuses : statusesFor(records, students, date, grade, section)
  useEffect(() => {
    void Promise.all([getStudents(), getAttendance()])
      .then(([loadedStudents, loadedRecords]) => { setStudents(loadedStudents); setRecords(loadedRecords) })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not load attendance data from Google Sheets.'))
  }, [])

  const count = (status: AttendanceStatus) => Object.values(statuses).filter((value) => value === status).length
  const setOne = (id: string, value: AttendanceStatus) => setAttendanceInput({ filter, statuses: { ...statuses, [id]: value } })
  const markAll = () => { setAttendanceInput({ filter, statuses: Object.fromEntries(roster.map((student) => [student.id, 'Present'])) }); setMessage('') }
  const save = async () => {
    if (!date) { setMessage('Choose a date before saving attendance.'); return }
    if (roster.length === 0) { setMessage('There are no active students in this class and section.'); return }
    if (Object.keys(statuses).length !== roster.length) { setMessage('Choose a status for each student before saving.'); return }
    try {
      setRecords(await saveAttendance(date, statuses))
      setMessage(`Attendance saved for ${roster.length} students on ${date}.`)
      setError('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save attendance.')
    }
  }

  return <div className="page-stack">
    <PageHeader title="Attendance" description="Record and review daily attendance for each class." />
    {error && <div className="data-notice data-error" role="alert"><span>DATA ERROR</span>{error}</div>}
    <div className="data-notice"><span>GOOGLE SHEETS</span> Attendance records are loaded from your connected spreadsheet.</div>
    <section className="panel attendance-controls"><div className="attendance-filter-group">
      <Field label="Attendance date"><input type="date" value={date} onChange={(event) => { setDate(event.target.value); setMessage('') }} /></Field>
      <Field label="Class and section"><select value={selectedClass ? `${selectedClass.className}|${selectedClass.section}` : ''} onChange={(event) => { setSelectedClassKey(event.target.value); setMessage('') }}><option value="">Select a class</option>{classOptions.map((item) => <option key={`${item.className}|${item.section}`} value={`${item.className}|${item.section}`}>{item.className} · Section {item.section}</option>)}</select></Field>
    </div><Button variant="secondary" onClick={markAll}><Check size={16} /> Mark all present</Button></section>
    <div className="attendance-summary">
      <div className="attendance-stat"><div className="att-stat-icon present"><UserCheck size={17} /></div><div><span>Present</span><strong>{count('Present')}</strong></div></div>
      <div className="attendance-stat"><div className="att-stat-icon absent"><X size={17} /></div><div><span>Absent</span><strong>{count('Absent')}</strong></div></div>
      <div className="attendance-stat"><div className="att-stat-icon late"><Clock3 size={17} /></div><div><span>Late</span><strong>{count('Late')}</strong></div></div>
      <div className="attendance-stat"><div className="att-stat-icon excused"><FileText size={17} /></div><div><span>Excused</span><strong>{count('Excused')}</strong></div></div>
      <div className="attendance-total"><ClipboardCheck size={18} /><span>Total roster</span><strong>{roster.length}</strong></div>
    </div>
    <section className="panel directory-panel"><div className="panel-heading attendance-roster-title"><div><h2>{grade} · Section {section}</h2><p>{new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div><Badge tone="blue">{roster.length} students</Badge></div>
      {roster.length === 0 ? <EmptyState title="No active students in this section" description="Add active students to an assigned class before recording attendance." /> :
      <div className="table-scroll"><table className="attendance-table"><thead><tr><th>Student</th><th>Admission no.</th><th>Attendance status</th></tr></thead><tbody>{roster.map((student) => <tr key={student.id}><td><div className="person-cell"><div className="person-avatar">{student.name.split(' ').map((part) => part[0]).join('')}</div><strong>{student.name}</strong></div></td><td className="mono-text">{student.admissionNo}</td><td><div className="attendance-options">{(['Present', 'Absent', 'Late', 'Excused'] as const).map((value) => <button key={value} className={`attendance-option ${statuses[student.id] === value ? `selected ${value.toLowerCase()}` : ''}`} onClick={() => setOne(student.id, value)} aria-pressed={statuses[student.id] === value}>{value}</button>)}</div></td></tr>)}</tbody></table></div>}
      <div className="attendance-submit"><div className={message.startsWith('Attendance saved') ? 'inline-success' : 'inline-message'}>{message || 'You can update attendance any time before you save.'}</div><Button onClick={save} disabled={!roster.length}><Check size={16} /> Save attendance</Button></div>
    </section>
  </div>
}

export function HomeworkPage() {
  const [assignments, setAssignments] = useState<Homework[]>([])
  const [classRooms, setClassRooms] = useState<ClassRoom[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    void Promise.all([getHomework(), getClasses()])
      .then(([loadedAssignments, loadedClasses]) => { setAssignments(loadedAssignments); setClassRooms(loadedClasses) })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not load homework from Google Sheets.'))
  }, [])
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All classes')
  const classOptions = classRooms.map((room) => `${room.className}${room.section}`)
  const filtered = assignments.filter((item) => (`${item.title} ${item.subject}`.toLowerCase().includes(search.toLowerCase())) && (classFilter === 'All classes' || item.className === classFilter))
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const assignment: Homework = { id: `h-${Date.now()}`, title: String(data.get('title')).trim(), instructions: String(data.get('instructions')).trim(), className: String(data.get('className')), subject: String(data.get('subject')), assignedDate: today(), dueDate: String(data.get('dueDate')), submitted: 0, total: 0 }
    try {
      setAssignments(await saveHomework(assignment))
      setShowForm(false)
      setError('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save the homework.')
    }
  }
  return <div className="page-stack">
    <PageHeader title="Homework" description="Create assignments and keep an eye on class submissions." action={<Button onClick={() => setShowForm(true)} disabled={!classOptions.length}><Plus size={16} /> Create homework</Button>} />
    {error && <div className="data-notice data-error" role="alert"><span>DATA ERROR</span>{error}</div>}
    <div className="data-notice"><span>GOOGLE SHEETS</span> Homework assignments are loaded from your connected spreadsheet.</div>
    <section className="panel directory-panel">
      <div className="filter-toolbar"><label className="control-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search homework or subject" aria-label="Search homework" /></label><select value={classFilter} aria-label="Filter homework by class" onChange={(event) => setClassFilter(event.target.value)}><option>All classes</option>{classOptions.map((item) => <option key={item}>{item}</option>)}</select><span className="result-count">{filtered.length} assignments</span></div>
      <div className="homework-cards">{filtered.map((item) => {
        const progress = item.total ? Math.round(item.submitted / item.total * 100) : 0
        return <article className="homework-card" key={item.id}><div className="homework-card-head"><div className="homework-icon"><BookOpenIcon /></div><Badge tone={item.total > 0 && item.submitted === item.total ? 'success' : 'warning'}>{item.total ? `${item.total - item.submitted} pending` : 'New'}</Badge></div>
          <h2>{item.title}</h2><p className="homework-instructions">{item.instructions}</p><div className="homework-tags"><Badge tone="blue">{item.className}</Badge><Badge>{item.subject}</Badge></div>
          <div className="homework-dates"><span><CalendarDays size={14} /> Assigned {item.assignedDate}</span><span><Clock3 size={14} /> Due {item.dueDate}</span></div>
          <div className="submission-progress"><div><span>Submissions</span><strong>{item.submitted} / {item.total || '—'}</strong></div><div className="class-progress"><i style={{ width: `${progress}%` }} /></div></div>
        </article>
      })}</div>
      {!filtered.length && <EmptyState title="No homework found" description={classOptions.length ? 'Create an assignment or adjust your filters.' : 'Add or assign a class before creating homework.'} />}
    </section>
    {showForm && <Modal title="Create homework" onClose={() => setShowForm(false)}><form className="form-grid one-column" onSubmit={save}>
      <Field label="Assignment title"><input name="title" required autoFocus placeholder="e.g. Fractions practice sheet" /></Field>
      <Field label="Instructions"><textarea name="instructions" required rows={3} placeholder="What should students complete?" /></Field>
      <div className="form-row"><Field label="Class"><select name="className" required>{classOptions.map((item) => <option key={item}>{item}</option>)}</select></Field><Field label="Subject"><select name="subject">{['English', 'Mathematics', 'Science', 'Social Studies', 'Hindi', 'EVS'].map((subject) => <option key={subject}>{subject}</option>)}</select></Field></div>
      <Field label="Due date"><input name="dueDate" type="date" required min={today()} /></Field>
      <FormActions onCancel={() => setShowForm(false)} submit="Publish homework" />
    </form></Modal>}
  </div>
}

function BookOpenIcon() { return <FileText size={18} /> }

export function AnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([])
  const [error, setError] = useState('')
  useEffect(() => { void getAnnouncements().then(setItems).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not load announcements from Google Sheets.')) }, [])
  const [editing, setEditing] = useState<Announcement | null>(null)
  const [viewing, setViewing] = useState<Announcement | null>(null)
  const [showArchived, setShowArchived] = useState(false)
  const visible = items.filter((item) => showArchived || !item.archived)
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const item: Announcement = { id: editing?.id ?? `a-${Date.now()}`, title: String(data.get('title')).trim(), message: String(data.get('message')).trim(), audience: String(data.get('audience')), publishedDate: today(), archived: false }
    try {
      setItems(await saveAnnouncement(item))
      setEditing(null)
      setError('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save the announcement.')
    }
  }
  const archive = async (item: Announcement) => {
    if (!window.confirm(`Archive “${item.title}”?`)) return
    try {
      setItems(await archiveAnnouncement(item.id))
      setError('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not archive the announcement.')
    }
  }
  return <div className="page-stack">
    <PageHeader title="Announcements" description="Share timely school updates with families and staff." action={<Button onClick={() => setEditing({ id: '', title: '', message: '', audience: 'School-wide', publishedDate: today(), archived: false })}><Plus size={16} /> Create announcement</Button>} />
    {error && <div className="data-notice data-error" role="alert"><span>DATA ERROR</span>{error}</div>}
    <div className="data-notice"><span>GOOGLE SHEETS</span> Announcements are saved to your connected spreadsheet; no notifications are sent.</div>
    <div className="announcement-page-toolbar"><span>{visible.length} announcements</span><button className={`toggle-link ${showArchived ? 'toggle-on' : ''}`} onClick={() => setShowArchived(!showArchived)}><Archive size={15} /> {showArchived ? 'Hide archived' : 'Show archived'}</button></div>
    <div className="announcement-cards">{visible.map((item, index) => <article className={`announcement-card ${item.archived ? 'archived-card' : ''}`} key={item.id}><div className={`announcement-card-symbol symbol-${index % 3}`}><Send size={17} /></div><div className="announcement-card-body"><div className="announcement-card-meta"><Badge tone={item.audience === 'School-wide' ? 'blue' : 'neutral'}>{item.audience}</Badge>{item.archived && <Badge>Archived</Badge>}<span>{item.publishedDate}</span></div><h2>{item.title}</h2><p>{item.message}</p><div className="announcement-card-actions"><button onClick={() => setViewing(item)}><Eye size={14} /> Read details</button>{!item.archived && <><button onClick={() => setEditing(item)}><Search size={14} /> Edit</button><button className="archive-action" onClick={() => archive(item)}><Archive size={14} /> Archive</button></>}</div></div></article>)}</div>
    {visible.length === 0 && <section className="panel"><EmptyState title="No announcements yet" description="Create an announcement to share your first update." /></section>}
    {editing && <Modal title={editing.id ? 'Edit announcement' : 'Create announcement'} onClose={() => setEditing(null)}><form className="form-grid one-column" onSubmit={save}>
      <Field label="Title"><input name="title" required maxLength={100} defaultValue={editing.title} autoFocus placeholder="Announcement title" /></Field><Field label="Message"><textarea name="message" rows={5} required maxLength={1000} defaultValue={editing.message} placeholder="Write a clear message for your audience." /></Field><Field label="Audience"><select name="audience" defaultValue={editing.audience}><option>School-wide</option>{grades.map((grade) => <option key={grade}>{grade}</option>)}<option>Grades 3–5</option><option>Teachers</option></select></Field>
      <FormActions onCancel={() => setEditing(null)} submit={editing.id ? 'Save changes' : 'Publish announcement'} />
    </form></Modal>}
    {viewing && <Modal title={viewing.title} onClose={() => setViewing(null)}><div className="announcement-detail"><Badge tone="blue">{viewing.audience}</Badge><span className="muted-text">{viewing.publishedDate}</span><p>{viewing.message}</p><Button variant="secondary" onClick={() => setViewing(null)}>Close</Button></div></Modal>}
  </div>
}
