# 🌙 Ilmora — School Management, Made Meaningful

<p align="center">
  <img src="https://placehold.co/180x180/102B24/F4D9A0?text=I" width="120" alt="Ilmora logo placeholder" />
</p>

<h3 align="center">Where Knowledge Meets Simplicity</h3>

<p align="center">
  A modern school management platform designed for primary schools in India, bringing students, teachers, parents, and administrators into one connected experience.
</p>

<p align="center">
  <a href="https://github.com/Tanzilahmed06/Ilmora-/stargazers">
    <img src="https://img.shields.io/github/stars/Tanzilahmed06/Ilmora-?style=for-the-badge&color=C9A45C&label=STARS" alt="GitHub stars" />
  </a>
  <a href="https://github.com/Tanzilahmed06/Ilmora-/network/members">
    <img src="https://img.shields.io/github/forks/Tanzilahmed06/Ilmora-?style=for-the-badge&color=376B5A&label=FORKS" alt="GitHub forks" />
  </a>
  <a href="https://github.com/Tanzilahmed06/Ilmora-/issues">
    <img src="https://img.shields.io/github/issues/Tanzilahmed06/Ilmora-?style=for-the-badge&color=527A9B&label=ISSUES" alt="GitHub issues" />
  </a>
  <a href="https://github.com/Tanzilahmed06/Ilmora-/commits">
    <img src="https://img.shields.io/github/last-commit/Tanzilahmed06/Ilmora-?style=for-the-badge&color=777777" alt="Last commit" />
  </a>
</p>

<p align="center">
  <a href="#-about-ilmora">About</a> •
  <a href="#-features">Features</a> •
  <a href="#-how-it-works">Workflow</a> •
  <a href="#-technology">Technology</a> •
  <a href="#-getting-started">Get Started</a> •
  <a href="#-roadmap">Roadmap</a>
</p>

---

## 🕌 About Ilmora

**Ilmora** is a school ERP project focused on making everyday school administration simpler, more organized, and accessible.

Built with the needs of Indian primary schools in mind, Ilmora aims to bring essential academic and administrative activities together in one place instead of relying on scattered registers, spreadsheets, and manual records.

The name reflects a vision inspired by *ilm* — the Arabic word for knowledge — combined with a modern, approachable technology brand.

### ✨ Our vision

> Make school management simpler for educators, more transparent for parents, and more organized for every learner.

**Designed around three principles:**

- 🌱 **Simplicity** — interfaces that are easy to understand and use.
- 🤝 **Connection** — better coordination between schools, teachers, and families.
- 🔐 **Trust** — a strong focus on privacy, accurate records, and responsible data handling.

## 🎯 Why Ilmora?

Many smaller schools still handle daily operations through separate registers, paper notices, and disconnected digital tools.

Ilmora aims to provide a unified alternative.

| Traditional approach | Ilmora's intended approach |
|---|---|
| Paper-based student records | Organized digital student profiles |
| Manual attendance registers | Streamlined attendance workflows |
| Separate fee records | Centralized fee tracking |
| Paper notices and reminders | A connected communication experience |
| Difficult report preparation | Easier access to academic information |

*These are project goals, not claims that every feature is already implemented.*

## 🚀 Features

Explore the main modules planned for the Ilmora experience.

<details open>
<summary><strong>🎓 Student Management</strong></summary>

- Maintain student profiles and admission information.
- Organize students by class and section.
- Keep essential academic records accessible.
- Support student record updates and searches.

</details>

<details>
<summary><strong>🧑‍🏫 Teacher & Staff Management</strong></summary>

- Organize teacher and staff profiles.
- Associate teachers with classes and subjects.
- Support staff information management.
- Simplify access to relevant school records.

</details>

<details>
<summary><strong>📅 Attendance Management</strong></summary>

- Record daily student attendance.
- Review attendance by date, class, and student.
- Identify attendance patterns.
- Support attendance summaries and reports.

</details>

<details>
<summary><strong>💳 Fee Management</strong></summary>

- Maintain student fee records.
- Track payment status and outstanding balances.
- Organize payment history.
- Support receipt generation when implemented.

</details>

<details>
<summary><strong>📚 Academics & Examinations</strong></summary>

- Organize classes, subjects, and academic sessions.
- Maintain marks and assessment records.
- Support report cards and academic progress summaries.

</details>

<details>
<summary><strong>👨‍👩‍👧 Parent Communication</strong></summary>

- Provide a foundation for parent-facing information.
- Share attendance, fee, and academic updates.
- Plan announcements and school notifications.

</details>

<details>
<summary><strong>📊 Dashboard & Reports</strong></summary>

- Present important school information in one place.
- Support summaries for attendance, admissions, and fees.
- Help administrators monitor daily operations.

</details>

> **Feature note:** The sections above describe the intended product scope. Refer to the current source code to determine which modules are functional, in development, or planned.

## 🔄 How It Works

```mermaid
flowchart TD
    A["🏫 Ilmora School ERP"] --> B["🛡️ Administrator"]
    A --> C["🧑‍🏫 Teacher"]
    A --> D["👨‍👩‍👧 Parent"]

    B --> E["Student & Staff Records"]
    B --> F["Fees & Reports"]
    C --> G["Attendance & Academics"]
    D --> H["Student Updates"]

    E --> I["📊 Organized School Information"]
    F --> I
    G --> I
    H --> I

    style A fill:#102B24,color:#F4D9A0,stroke:#C9A45C
    style I fill:#376B5A,color:#FFFFFF,stroke:#C9A45C
```

*Conceptual workflow illustrating the intended system. Actual available roles and workflows depend on the implementation.*

## 🎨 Brand Identity

Ilmora combines a modern software identity with a subtle cultural inspiration.

| Element | Direction |
|---|---|
| 🌲 Deep green | Trust, growth, and stability |
| ✨ Warm gold | Knowledge, quality, and achievement |
| 🤍 Soft ivory | Clarity and a welcoming learning environment |
| 🕌 Subtle Islamic influence | Inspired by the concept of *ilm* without overwhelming the interface |
| 📱 Responsive design | Comfortable use across desktop, tablet, and mobile |

The goal is a professional education product suitable for diverse Indian schools, including institutions that value an Islamic-inspired identity.

## 🛠️ Technology

The technology section should reflect the packages and services actually present in this repository.

Potential implementation areas:

- **Frontend:** User interface and responsive layouts
- **Backend:** Application logic and server-side processing, if configured
- **Database:** Student, staff, attendance, and fee records
- **Authentication:** Secure access and role-based permissions
- **Deployment:** Hosting and production configuration

> Update this section with the exact framework, database, and services used by the current codebase. Do not list technologies that have not been integrated.

## 📂 Project Structure

The following is an illustrative structure. Adapt it to match the actual repository.

```text
Ilmora-/
├── public/              # Public assets
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/           # Application pages
│   ├── layouts/         # Shared layouts
│   ├── services/        # API and data services
│   ├── assets/          # Images, icons, and styles
│   └── ...              # Other application modules
├── .env.example         # Example configuration, if applicable
├── package.json
└── README.md
```

## ⚡ Getting Started

Follow these steps if this repository uses a Node.js-based application with npm.

### Prerequisites

- [Node.js](https://nodejs.org/) — compatible with the project's dependencies
- npm, included with Node.js
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Tanzilahmed06/Ilmora-.git
```

### 2. Open the project directory

```bash
cd Ilmora-
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a local `.env` only if one does not already exist:

```powershell
# Windows PowerShell
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Configure the Google Sheets spreadsheet ID and service-account email, and put the service-account JSON file at the path in `GOOGLE_APPLICATION_CREDENTIALS` (default: `secrets/service-account.json`). Enable the Sheets API and share the spreadsheet with that service account.

For Google sign-in, create an OAuth client ID of type **Web application**. Add `http://localhost:5173` as an authorized JavaScript origin and `http://localhost:5173/auth/google/callback` as an authorized redirect URI. Set `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET` in `.env`. Any Google account with a verified email can start sign-in, but only accounts with a server-verified school role can access school data. Set `ILMORA_SESSION_SECRET` to a unique random value; for example, generate one locally with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Keep `.env` and all credential files private. Never paste secrets into chat or commit them.

### Role setup and student linking

Set `ILMORA_ADMIN_ACCESS_CODE` and `ILMORA_TEACHER_ACCESS_CODE` in the API server's `.env`. Use private, hard-to-guess invitation values and never place them in frontend code or public environment variables. The codes are checked only during initial role setup; established roles are saved in the private `Users` sheet and reused on later sign-ins.

The API creates the `Users` sheet if it is missing. It also appends a `loginEmail` header to the existing `Students` sheet when the current columns are an exact prefix; existing student rows are preserved and remain unlinked until an administrator enters an email. To enable student access, an administrator must enter the student's verified Google email in that student's record. Students cannot choose a record or enter an admission number to claim someone else's identity. Teacher setup requires both the teacher invitation code and an active `Teachers` row whose email matches the signed-in Google account.

All collection reads and writes are authorized and filtered by the API server. Google Sheets does not provide row-level security for these application roles, so keep the spreadsheet private to trusted administrators and the service account. The current schema has no fee, exam/results, or timetable collections; those dashboard areas show an explicit unconfigured state rather than invented data.

### Email/password sign-in and local demo accounts

Google sign-in remains available. Email/password sign-in is a separate option for accounts already present in the private `Users` sheet; there is no public registration or password reset flow. Passwords are stored as salted scrypt hashes, never as plain text.

For local demonstrations only, seed twenty linked demo students, two demo teachers, one demo administrator, and their two assigned classes (ten students per class):

```powershell
npm run seed:demo
```

The demo emails use the reserved `@ilmora.test` domain:

- Admin: `admin.demo@ilmora.test`
- Teachers: `teacher01@ilmora.test` through `teacher02@ilmora.test`
- Students: `student01@ilmora.test` through `student20@ilmora.test`

Set a password for an existing demo account from a local interactive terminal. Input is hidden, and the password is written only as a salted hash:

```powershell
npm run set-password -- admin.demo@ilmora.test
```

Repeat with any listed email to provision another account. Passwords must be at least 12 characters. Demo records are synthetic and should not be seeded into a production school spreadsheet.

### 5. Start the development server

Start the API and frontend in separate terminals:

```bash
npm run dev:api
```

```bash
npm run dev
```

Open `http://localhost:5173`. Use either Google sign-in or a provisioned email/password account. After Google sign-in, users without a saved role are directed to role setup. Admins and teachers provide the server-configured invitation code once; students must already be linked to an active student row by email. Roleless accounts cannot read or change school collections.

### 6. Build for production

```bash
npm run build
```

The local OAuth callback and in-memory sessions are for development only. Before deployment, configure HTTPS, secure cookies, a persistent session store, and the production OAuth origins and redirect URI.

## 🗺️ Roadmap

The following is a proposed roadmap, not a statement of completed work.

- [ ] Establish a responsive school dashboard.
- [ ] Implement student admissions and profile management.
- [ ] Build attendance workflows.
- [ ] Add fee tracking and payment records.
- [ ] Develop class, subject, and examination management.
- [ ] Introduce parent-facing access.
- [ ] Add printable reports and receipts.
- [ ] Expand authentication with roles and server-enforced permissions.
- [ ] Improve accessibility and mobile usability.
- [ ] Test workflows and prepare production deployment.

## 🔐 Privacy & Security

Student information deserves particular care.

Ilmora's development should prioritize:

- Authentication and authorization appropriate to each role.
- Server-side permission checks for sensitive operations.
- Safe handling of student and parent information.
- Secure configuration and secret management.
- Input validation and appropriate error handling.
- Reliable backups and data-retention practices.
- Testing before real student information is introduced.

A role selector or hidden frontend screen alone does not provide secure access control.

**Do not use real student records in an unverified development or demonstration environment.**

## 🧪 Testing & Quality

Run the role-policy tests with `node --test server/role-access.test.js` and run the production compile/build with `npm run build`. Useful additional checks include:

- [ ] Validate forms and required fields.
- [ ] Test class and student record workflows.
- [ ] Verify attendance and fee calculations.
- [ ] Check role-based access restrictions against a live authenticated Google session.
- [ ] Test responsive layouts on different screen sizes.
- [ ] Confirm that production builds succeed.
- [ ] Test error states and empty data states.

## 🤝 Contributing

Contributions, ideas, and constructive feedback are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test the affected workflows.
5. Open a pull request describing your changes.

For larger changes, open an issue first so the proposed work can be discussed.

## 💡 Suggestions & Bug Reports

Found an issue or have an idea?

- [Report a bug](https://github.com/Tanzilahmed06/Ilmora-/issues/new)
- [Request a feature](https://github.com/Tanzilahmed06/Ilmora-/issues/new)
- [Explore the source code](https://github.com/Tanzilahmed06/Ilmora-)

Please include clear reproduction steps when reporting a bug. Avoid including passwords, personal student information, or other sensitive data.

## 📜 License

No license has been specified in this README. Before others reuse or redistribute the code, add an appropriate license to the repository and link it here.

## 🌙 The Meaning Behind Ilmora

*Ilm* (علم) means **knowledge** in Arabic.

Ilmora's brand identity draws inspiration from the value of knowledge and the role education plays in shaping the future. The name **Ilmora** is a modern brand name inspired by that concept, rather than a claim that the complete name is a traditional Arabic word.

> Every organized classroom creates space for better learning. Ilmora aims to make that organization simpler.

---

<p align="center">
  <strong>🌱 Ilmora — Where Knowledge Meets Simplicity</strong>
  <br />
  Built with purpose for better school management.
  <br /><br />
  <a href="https://github.com/Tanzilahmed06/Ilmora-">Repository</a>
  •
  <a href="https://github.com/Tanzilahmed06/Ilmora-/issues">Feedback & Issues</