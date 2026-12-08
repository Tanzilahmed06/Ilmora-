# Ilmora

Responsive school management UI for primary grades (1–5), built with React, TypeScript, Vite, Tailwind CSS, React Router, Lucide, and Recharts. Students, teachers, classes, attendance, homework, and announcements use a local Node.js API backed by Google Sheets.

## Google Sheets local setup

1. Enable the Google Sheets API in the Google Cloud project and create a service account.
2. Share the spreadsheet with the service-account email as an Editor.
3. Download a JSON key for the service account. Keep it private.
4. Copy `.env.example` to `.env`. The spreadsheet ID and service-account email are already filled in; set `GOOGLE_APPLICATION_CREDENTIALS` to the downloaded key file path.
5. Put the key file at `secrets/service-account.json` (or update the path in `.env`). The `secrets` directory and `.env` are git-ignored.
6. Start the API and frontend in separate terminals:

```powershell
npm install
npm run dev:api
```

```powershell
npm run dev
```

The API binds only to `127.0.0.1:3001`; Vite proxies `/api` requests to it. On first startup, the API creates these tabs and headers if they are missing:

| Tab | Header row |
| --- | --- |
| Students | `id, name, admissionNo, className, section, guardian, phone, status` |
| Teachers | `id, name, employeeId, subjects, classes, email, phone, status` |
| Classes | `id, className, section, count, teacher, subjects` |
| Attendance | `studentId, date, status` |
| Homework | `id, title, instructions, className, subject, assignedDate, dueDate, submitted, total` |
| Announcements | `id, title, message, audience, publishedDate, archived` |

If a tab already has a different header row, startup stops with an error instead of changing its data. Add class rows to the `Classes` tab directly in Sheets; `subjects` should be a JSON array, for example `["English","Mathematics"]`.

This backend has no user login and is intended for local testing only. Do not expose it to the internet or use real student/staff records until authentication and deployment security are added. Google Sheets sharing controls who can access the spreadsheet.

## Other commands

```powershell
npm run build
npm run preview
npm run lint
```

## Included pages

`/login`, `/dashboard`, `/students`, `/teachers`, `/classes`, `/attendance`, `/homework`, `/announcements`, `/timetable`, `/reports`, and `/settings`. The login page currently previews Google sign-in only; authentication is not connected yet. Dashboard, timetable, and parts of reports/settings still contain demonstration-only figures.
