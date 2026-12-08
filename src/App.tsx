import { lazy, Suspense } from 'react'
import { Link, Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout'
import './App.css'

const Dashboard = lazy(() => import('./pages/Dashboard').then((module) => ({ default: module.Dashboard })))
const StudentsPage = lazy(() => import('./pages/ManagementPages').then((module) => ({ default: module.StudentsPage })))
const TeachersPage = lazy(() => import('./pages/ManagementPages').then((module) => ({ default: module.TeachersPage })))
const ClassesPage = lazy(() => import('./pages/ManagementPages').then((module) => ({ default: module.ClassesPage })))
const AttendancePage = lazy(() => import('./pages/SchoolPages').then((module) => ({ default: module.AttendancePage })))
const HomeworkPage = lazy(() => import('./pages/SchoolPages').then((module) => ({ default: module.HomeworkPage })))
const AnnouncementsPage = lazy(() => import('./pages/SchoolPages').then((module) => ({ default: module.AnnouncementsPage })))
const TimetablePage = lazy(() => import('./pages/OverviewPages').then((module) => ({ default: module.TimetablePage })))
const ReportsPage = lazy(() => import('./pages/OverviewPages').then((module) => ({ default: module.ReportsPage })))
const SettingsPage = lazy(() => import('./pages/OverviewPages').then((module) => ({ default: module.SettingsPage })))
const LoginPage = lazy(() => import('./pages/LoginPage').then((module) => ({ default: module.LoginPage })))

function NotFound() {
  return <div className="not-found"><strong>404</strong><h1>Page not found</h1><p>The page you’re looking for isn’t part of this demo workspace.</p><Link className="button button-primary" to="/dashboard">Back to dashboard</Link></div>
}

export default function App() {
  return <Suspense fallback={<div className="loading-screen" role="status">Loading workspace…</div>}><Routes>
    <Route path="login" element={<LoginPage />} />
    <Route element={<AppLayout />}>
      <Route index element={<Navigate to="/login" replace />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="students" element={<StudentsPage />} />
      <Route path="teachers" element={<TeachersPage />} />
      <Route path="classes" element={<ClassesPage />} />
      <Route path="attendance" element={<AttendancePage />} />
      <Route path="homework" element={<HomeworkPage />} />
      <Route path="announcements" element={<AnnouncementsPage />} />
      <Route path="timetable" element={<TimetablePage />} />
      <Route path="reports" element={<ReportsPage />} />
      <Route path="settings" element={<SettingsPage />} />
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes></Suspense>
}
