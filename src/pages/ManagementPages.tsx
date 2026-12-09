import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Eye, Pencil, Plus, Search, UserRound, Archive, UsersRound, BookOpen, X } from 'lucide-react'
import { getStudents, saveStudent, archiveStudent } from '../services/students'
import { getTeachers, saveTeacher } from '../services/teachers'
import { getClasses } from '../services/classes'
import type { ClassRoom, RecordStatus, Student, Teacher } from '../types'
import { Badge, Button, EmptyState, Field, FormActions, Modal, PageHeader } from '../components/ui'

const classes = ['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5']
const statusTone = (status: RecordStatus) => status === 'Active' ? 'success' as const : 'neutral' as const
const initials = (name: string) => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()

export function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [error, setError] = useState('')
  useEffect(() => { void getStudents().then(setStudents).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not load students from Google Sheets.')) }, [])
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const [classFilter, setClassFilter] = useState('All classes')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [editing, setEditing] = useState<Student | null>(null)
  const [viewing, setViewing] = useState<Student | null>(null)
  const filtered = useMemo(() => students.filter((student) => {
    const term = search.trim().toLowerCase()
    return (!term || `${student.name} ${student.admissionNo}`.toLowerCase().includes(term))
      && (classFilter === 'All classes' || student.className === classFilter)
      && (statusFilter === 'All statuses' || student.status === statusFilter)
  }), [students, search, classFilter, statusFilter])
  const updateSearch = (value: string) => setSearchParams((current) => {
    const next = new URLSearchParams(current)
    if (value) next.set('search', value)
    else next.delete('search')
    return next
  }, { replace: true })

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const student: Student = {
      id: editing?.id ?? `s-${Date.now()}`,
      name: String(data.get('name')).trim(),
      admissionNo: String(data.get('admissionNo')).trim(),
      className: String(data.get('className')),
      section: String(data.get('section')),
      guardian: String(data.get('guardian')).trim(),
      phone: String(data.get('phone')).trim(),
      status: String(data.get('status')) as RecordStatus,
      loginEmail: String(data.get('loginEmail')).trim().toLowerCase(),
    }
    try {
      setStudents(await saveStudent(student))
      setEditing(null)
      setError('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save the student.')
    }
  }

  const archive = async (student: Student) => {
    if (!window.confirm(`Archive ${student.name}? They will remain in the student list as inactive.`)) return
    try {
      setStudents(await archiveStudent(student.id))
      setError('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not archive the student.')
    }
  }

  return <div className="page-stack">
    <PageHeader title="Students" description="Manage student records, guardians, and enrolment status." action={<Button onClick={() => setEditing({ id: '', name: '', admissionNo: '', className: 'Grade 1', section: 'A', guardian: '', phone: '', status: 'Active', loginEmail: '' })}><Plus size={16} /> Add student</Button>} />
    {error && <div className="data-notice data-error" role="alert"><span>DATA ERROR</span>{error}</div>}
    <div className="data-notice"><span>GOOGLE SHEETS</span> Student records are loaded from your connected spreadsheet.</div>
    <section className="panel directory-panel">
      <div className="filter-toolbar">
        <label className="control-search"><Search size={16} /><input value={search} onChange={(event) => updateSearch(event.target.value)} placeholder="Search name or admission no." aria-label="Search students by name or admission number" /></label>
        <select aria-label="Filter by class" value={classFilter} onChange={(event) => setClassFilter(event.target.value)}><option>All classes</option>{classes.map((item) => <option key={item}>{item}</option>)}</select>
        <select aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All statuses</option><option>Active</option><option>Inactive</option></select>
        <span className="result-count">{filtered.length} students</span>
      </div>
      <div className="table-scroll"><table><thead><tr><th>Student</th><th>Admission no.</th><th>Class</th><th>Guardian contact</th><th>Student sign-in</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
        {filtered.map((student) => <tr key={student.id}><td><div className="person-cell"><div className="person-avatar">{initials(student.name)}</div><strong>{student.name}</strong></div></td><td className="mono-text">{student.admissionNo}</td><td>{student.className} <span className="muted-text">· {student.section}</span></td><td><strong className="guardian-name">{student.guardian}</strong><span className="table-subtext">{student.phone}</span></td><td>{student.loginEmail || <span className="muted-text">Not linked</span>}</td><td><Badge tone={statusTone(student.status)}>{student.status}</Badge></td><td><div className="row-actions"><button title="View student" aria-label={`View ${student.name}`} onClick={() => setViewing(student)}><Eye size={16} /></button><button title="Edit student" aria-label={`Edit ${student.name}`} onClick={() => setEditing(student)}><Pencil size={15} /></button><button title="Archive student" aria-label={`Archive ${student.name}`} onClick={() => archive(student)}><Archive size={15} /></button></div></td></tr>)}
      </tbody></table></div>
      {filtered.length === 0 && <EmptyState title="No students found" description="Try adjusting your search or filters." />}
      <div className="table-footer"><span>Showing {filtered.length ? 1 : 0}–{filtered.length} of {filtered.length} records</span><span>Saved to the connected spreadsheet.</span></div>
    </section>
    {editing && <Modal title={editing.id ? 'Edit student' : 'Add student'} onClose={() => setEditing(null)}><form className="form-grid" onSubmit={save}>
      <Field label="Student name"><input name="name" required defaultValue={editing.name} placeholder="e.g. Aarav Sharma" autoFocus /></Field>
      <Field label="Admission number"><input name="admissionNo" required defaultValue={editing.admissionNo} placeholder="e.g. SS-2026-0012" /></Field>
      <Field label="Class"><select name="className" defaultValue={editing.className}>{classes.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <Field label="Section"><select name="section" defaultValue={editing.section}><option>A</option><option>B</option></select></Field>
      <Field label="Guardian name"><input name="guardian" required defaultValue={editing.guardian} placeholder="Parent or guardian" /></Field>
      <Field label="Guardian phone"><input name="phone" type="tel" required defaultValue={editing.phone} placeholder="+91 00000 00000" /></Field>
      <Field label="Student Google sign-in email"><input name="loginEmail" type="email" autoComplete="email" defaultValue={editing.loginEmail} placeholder="Optional — link a verified Google email" /><small className="field-help">Required before this student can claim a portal account. The email must be unique.</small></Field>
      <Field label="Status"><select name="status" defaultValue={editing.status}><option>Active</option><option>Inactive</option></select></Field>
      <FormActions onCancel={() => setEditing(null)} submit={editing.id ? 'Save changes' : 'Add student'} />
    </form></Modal>}
    {viewing && <Modal title="Student profile" onClose={() => setViewing(null)}><div className="profile-detail"><div className="detail-avatar">{initials(viewing.name)}</div><h3>{viewing.name}</h3><span>{viewing.admissionNo}</span><Badge tone={statusTone(viewing.status)}>{viewing.status}</Badge><div className="detail-list"><p><span>Class</span><strong>{viewing.className} · Section {viewing.section}</strong></p><p><span>Google sign-in</span><strong>{viewing.loginEmail || 'Not linked'}</strong></p><p><span>Guardian</span><strong>{viewing.guardian}</strong></p><p><span>Contact</span><strong>{viewing.phone}</strong></p></div></div></Modal>}
  </div>
}

export function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [error, setError] = useState('')
  useEffect(() => { void getTeachers().then(setTeachers).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not load teachers from Google Sheets.')) }, [])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All statuses')
  const [showForm, setShowForm] = useState(false)
  const filtered = teachers.filter((teacher) => (`${teacher.name} ${teacher.employeeId} ${teacher.subjects}`.toLowerCase().includes(search.toLowerCase())) && (status === 'All statuses' || teacher.status === status))
  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const teacher: Teacher = { id: `t-${Date.now()}`, name: String(data.get('name')).trim(), employeeId: String(data.get('employeeId')).trim(), subjects: String(data.get('subjects')).trim(), classes: String(data.get('classes')).trim(), email: String(data.get('email')).trim(), phone: String(data.get('phone')).trim(), status: 'Active' }
    try {
      setTeachers(await saveTeacher(teacher))
      setShowForm(false)
      setError('')
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Could not save the teacher.')
    }
  }
  return <div className="page-stack">
    <PageHeader title="Teachers" description="View staff details and their class and subject assignments." action={<Button onClick={() => setShowForm(true)}><Plus size={16} /> Add teacher</Button>} />
    {error && <div className="data-notice data-error" role="alert"><span>DATA ERROR</span>{error}</div>}
    <div className="data-notice"><span>GOOGLE SHEETS</span> Teacher records are loaded from your connected spreadsheet.</div>
    <section className="panel directory-panel"><div className="filter-toolbar"><label className="control-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search teachers or subjects" aria-label="Search teachers" /></label><select value={status} aria-label="Filter teacher status" onChange={(event) => setStatus(event.target.value)}><option>All statuses</option><option>Active</option><option>Inactive</option></select><span className="result-count">{filtered.length} teachers</span></div>
      <div className="table-scroll"><table><thead><tr><th>Teacher</th><th>Employee ID</th><th>Subjects</th><th>Assigned classes</th><th>Contact</th><th>Status</th></tr></thead><tbody>{filtered.map((teacher) => <tr key={teacher.id}><td><div className="person-cell"><div className="person-avatar teacher-avatar">{initials(teacher.name)}</div><strong>{teacher.name}</strong></div></td><td className="mono-text">{teacher.employeeId}</td><td>{teacher.subjects}</td><td>{teacher.classes}</td><td><strong className="guardian-name">{teacher.email}</strong><span className="table-subtext">{teacher.phone}</span></td><td><Badge tone={statusTone(teacher.status)}>{teacher.status}</Badge></td></tr>)}</tbody></table></div>
      {filtered.length === 0 && <EmptyState title="No teachers found" description="Try another search or status." />}
    </section>
    {showForm && <Modal title="Add teacher" onClose={() => setShowForm(false)}><form className="form-grid" onSubmit={save}>
      <Field label="Teacher name"><input name="name" required autoFocus placeholder="Full name" /></Field><Field label="Employee ID"><input name="employeeId" required placeholder="e.g. EMP-1240" /></Field>
      <Field label="Subjects"><input name="subjects" required placeholder="e.g. Mathematics, Science" /></Field><Field label="Assigned classes"><input name="classes" required placeholder="e.g. Grade 3A, Grade 4B" /></Field>
      <Field label="Email"><input name="email" type="email" required placeholder="name@school.example" /></Field><Field label="Phone"><input name="phone" type="tel" required placeholder="+91 00000 00000" /></Field>
      <FormActions onCancel={() => setShowForm(false)} submit="Add teacher" />
    </form></Modal>}
  </div>
}

export function ClassesPage() {
  const [selected, setSelected] = useState<ClassRoom | null>(null)
  const [rooms, setRooms] = useState<ClassRoom[]>([])
  const [students, setStudents] = useState<Student[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    void Promise.all([getClasses(), getStudents()])
      .then(([loadedRooms, loadedStudents]) => { setRooms(loadedRooms); setStudents(loadedStudents) })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'Could not load classes from Google Sheets.'))
  }, [])
  return <div className="page-stack">
    <PageHeader title="Classes & sections" description="Explore class groups, teaching assignments, and subject coverage." />
    {error && <div className="data-notice data-error" role="alert"><span>DATA ERROR</span>{error}</div>}
    <div className="class-overview"><div><span>Configured grades</span><strong>{new Set(rooms.map((room) => room.className)).size}</strong></div><div><span>Sections</span><strong>{rooms.length}</strong></div><div><span>Active students</span><strong>{students.filter((student) => student.status === 'Active').length}</strong></div><div><span>Subjects listed</span><strong>{new Set(rooms.flatMap((room) => room.subjects)).size}</strong></div></div>
    <div className="class-card-grid">{rooms.map((room) => <article className="class-card" key={room.id}>
      <div className="class-card-top"><div className="class-icon"><BookOpen size={19} /></div><Badge tone="blue">Section {room.section}</Badge></div>
      <h2>{room.className}<span> · {room.section}</span></h2><p className="class-teacher"><UserRound size={15} /> {room.teacher}</p>
      <div className="class-card-meta"><div><UsersRound size={15} /><strong>{students.filter((student) => student.status === 'Active' && student.className === room.className && student.section === room.section).length}</strong><span>active students</span></div><div><BookOpen size={15} /><strong>{room.subjects.length}</strong><span>subjects</span></div></div>
      <div className="subject-tags">{room.subjects.slice(0, 3).map((subject) => <span key={subject}>{subject}</span>)}{room.subjects.length > 3 && <span>+{room.subjects.length - 3}</span>}</div>
      <button className="class-view-link" onClick={() => setSelected(room)}>View class <span>→</span></button>
    </article>)}</div>
    {selected && <Modal title={`${selected.className} · Section ${selected.section}`} onClose={() => setSelected(null)}><div className="class-detail-modal"><p className="class-teacher"><UserRound size={15} /> Class teacher: <strong>{selected.teacher}</strong></p><div className="detail-list"><p><span>Active students</span><strong>{students.filter((student) => student.status === 'Active' && student.className === selected.className && student.section === selected.section).length}</strong></p><p><span>Subject overview</span><strong>{selected.subjects.join(', ') || 'No subjects listed'}</strong></p></div><Button variant="secondary" onClick={() => setSelected(null)}><X size={15} /> Close details</Button></div></Modal>}
  </div>
}
