import { Link } from 'react-router-dom'
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, CalendarDays, GraduationCap, Users } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { demoAnnouncements, demoClasses, demoHomework } from '../data/demo'
import { Badge, PageHeader } from '../components/ui'

const attendanceData = [
  { day: 'Mon', present: 268, absent: 19 },
  { day: 'Tue', present: 273, absent: 14 },
  { day: 'Wed', present: 261, absent: 26 },
  { day: 'Thu', present: 276, absent: 11 },
  { day: 'Fri', present: 269, absent: 18 },
  { day: 'Today', present: 277, absent: 10 },
]

const stats = [
  { label: 'Total students', value: '287', note: '+12 from last term', icon: GraduationCap, tint: 'blue', trend: 'up' },
  { label: 'Total teachers', value: '24', note: 'Across 5 grades', icon: Users, tint: 'violet', trend: 'steady' },
  { label: 'Classes & sections', value: '10', note: 'Grades 1–5', icon: BookOpen, tint: 'amber', trend: 'steady' },
  { label: 'Attendance today', value: '96.5%', note: '277 of 287 students', icon: CalendarDays, tint: 'green', trend: 'up' },
]

export function Dashboard() {
  return <div className="page-stack">
    <PageHeader title="Good morning, Admin" description="Here’s what’s happening at Springfield Academy today." action={<div className="today-chip"><CalendarDays size={15} /> Tuesday, December 1, 2026</div>} />
    <div className="demo-banner"><span className="demo-dot" /> Demonstration workspace <span>·</span> Sample data for preview only</div>
    <section className="stats-grid" aria-label="School statistics">
      {stats.map(({ label, value, note, icon: Icon, tint, trend }) => <article className="stat-card" key={label}>
        <div className={`stat-icon ${tint}`}><Icon size={20} /></div><div className="stat-info"><span>{label}</span><strong>{value}</strong><small className={trend === 'up' ? 'positive-note' : ''}>{trend === 'up' ? <ArrowUpRight size={13} /> : null}{note}</small></div>
      </article>)}
    </section>
    <div className="dashboard-grid">
      <section className="panel attendance-panel">
        <div className="panel-heading"><div><h2>Attendance overview</h2><p>Daily student attendance this week</p></div><Badge tone="success">96.5% today</Badge></div>
        <div className="chart-legend"><span><i className="legend-present" /> Present</span><span><i className="legend-absent" /> Absent</span></div>
        <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={attendanceData} barGap={5} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#eef2f7" />
          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} dy={9} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
          <Tooltip cursor={{ fill: '#f7f9fc' }} contentStyle={{ border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 12 }} />
          <Bar dataKey="present" name="Present" fill="#2563eb" radius={[4, 4, 0, 0]} maxBarSize={24} />
          <Bar dataKey="absent" name="Absent" fill="#f3a64a" radius={[4, 4, 0, 0]} maxBarSize={24} />
        </BarChart></ResponsiveContainer></div>
      </section>
      <section className="panel announcements-panel">
        <div className="panel-heading"><div><h2>Recent announcements</h2><p>Latest updates for your school</p></div><Link className="text-link" to="/announcements">View all <ArrowRight size={14} /></Link></div>
        <div className="announcement-list">{demoAnnouncements.slice(0, 3).map((item, index) => <article className="announcement-preview" key={item.id}>
          <div className={`announcement-marker marker-${index + 1}`}><Activity size={15} /></div><div className="announcement-copy"><strong>{item.title}</strong><p>{item.message}</p><small>{item.publishedDate} <span>·</span> {item.audience}</small></div>
        </article>)}</div>
      </section>
      <section className="panel class-summary-panel">
        <div className="panel-heading"><div><h2>Class-wise summary</h2><p>Student distribution by grade</p></div><Link className="text-link" to="/classes">All classes <ArrowRight size={14} /></Link></div>
        <div className="class-summary">        {['Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5'].map((grade) => {
          const rooms = demoClasses.filter((item) => item.className === grade)
          const total = rooms.reduce((sum, item) => sum + item.count, 0)
          const width = Math.round(total / 64 * 100)
          return <div className="class-row" key={grade}><div className="class-row-title"><strong>{grade}</strong><span>{total} students</span></div><div className="class-progress"><i style={{ width: `${width}%` }} /></div><span className="section-count">{rooms.length} sections</span></div>
        })}</div>
      </section>
      <section className="panel events-panel">
        <div className="panel-heading"><div><h2>Upcoming school events</h2><p>Mark your calendar</p></div><CalendarDays className="subtle-icon" size={18} /></div>
        <div className="event-list">
          <div className="event-item"><div className="event-date"><strong>11</strong><span>DEC</span></div><div><strong>Annual sports day</strong><p>8:00 AM · School grounds</p></div><Badge tone="blue">School</Badge></div>
          <div className="event-item"><div className="event-date event-date-purple"><strong>16</strong><span>DEC</span></div><div><strong>Winter break begins</strong><p>After school · All grades</p></div><Badge>Holiday</Badge></div>
          <div className="event-item"><div className="event-date event-date-orange"><strong>19</strong><span>DEC</span></div><div><strong>Art exhibition</strong><p>10:00 AM · Assembly hall</p></div><Badge tone="warning">Grades 3–5</Badge></div>
        </div>
      </section>
      <section className="panel activity-panel">
        <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest updates from your team</p></div><Link className="text-link" to="/reports">Activity log <ArrowRight size={14} /></Link></div>
        <div className="activity-list">
          <div className="activity-item"><div className="activity-avatar activity-blue">PD</div><p><strong>Pooja Desai</strong> marked attendance for <b>Grade 2A</b><span>Today, 9:14 AM</span></p><ArrowUpRight size={15} /></div>
          <div className="activity-item"><div className="activity-avatar activity-green">RM</div><p><strong>Rahul Menon</strong> posted new homework in <b>Grade 5B</b><span>Today, 8:42 AM</span></p><BookOpen size={15} /></div>
          <div className="activity-item"><div className="activity-avatar activity-orange">AM</div><p><strong>Admin Manager</strong> published a school announcement<span>Yesterday, 4:30 PM</span></p><Activity size={15} /></div>
        </div>
      </section>
      <section className="panel homework-panel">
        <div className="panel-heading"><div><h2>Homework due soon</h2><p>Keep track of student submissions</p></div><Link className="text-link" to="/homework">View all <ArrowRight size={14} /></Link></div>
        <div className="homework-mini-list">{demoHomework.slice(0, 2).map((item) => <div className="homework-mini" key={item.id}><div><strong>{item.title}</strong><span>{item.className} · {item.subject}</span></div><div className="submission-mini"><strong>{item.submitted}/{item.total}</strong><span>submitted</span></div><ArrowDownRight size={15} /></div>)}</div>
      </section>
    </div>
    <p className="demo-footnote">All figures and records shown are illustrative demo data and do not represent real school records.</p>
  </div>
}
