# JobPortal

JobPortal is a full-stack job-listing and application web application built for
the CSE 414 Software Engineering Lab project. The repository contains a React
client, an Express API, MongoDB persistence, Firebase Authentication, and the
project documentation.

## Features

- Email/password registration and login, plus Google sign-in.
- Browse, search, filter, and paginate job listings.
- Create, update, and delete job listings.
- View job applicants and their resume/portfolio links.
- Apply to jobs with server-side identity, ownership, deadline, and duplicate
  checks.
- View and category-filter personal applications; download a PDF summary.
- Responsive interface, theme toggle, and static blog pages.

## Architecture

- `JobPortal-client/`: React 18, Vite, React Router, TanStack Query, Tailwind,
  DaisyUI, Firebase client SDK, and jsPDF.
- `JobPortal-server/`: Node.js, Express, MongoDB Native Driver, Firebase Admin
  token verification, and Node's built-in test runner.
- MongoDB database: `jobPortalDB`, with `jobs` and `appliedJobs` collections.

The client uses Firebase ID tokens to call protected API routes. The API derives
the authenticated identity from verified token claims. Job and application
records retain legacy field names for compatibility.

## Local development

1. Install a supported Node.js version and dependencies in both application
   folders:

   ```powershell
   cd JobPortal-client
   npm install
   Copy-Item .env.example .env
   ```

   Configure the Firebase web-app values and `VITE_API_URL` in the client
   environment file. Do not put service-account private keys or database
   credentials in the client.

2. Install and configure the API:

   ```powershell
   cd JobPortal-server
   npm install
   Copy-Item .env.example .env
   ```

   Provide a MongoDB connection and Firebase Admin credentials using
   `FIREBASE_SERVICE_ACCOUNT_JSON` or application default credentials.

3. Run the API and client in separate terminals:

   ```powershell
   cd JobPortal-server
   npm start
   ```

   ```powershell
   cd JobPortal-client
   npm run dev
   ```

The API listens on port 5000 by default. Configure the Firebase project and
MongoDB deployment for local testing; job application transactions require a
MongoDB replica set or sharded cluster.

## Verification

Run these commands from the corresponding application directory:

```powershell
# JobPortal-server
npm test

# JobPortal-client
npm run build
npm run lint
```

The latest documentation review recorded 23 passing backend unit tests and
passing frontend build and lint commands. No live Firebase authentication,
authenticated browser end-to-end run, or production database write test is
claimed.

## Documentation and submission files

- `resources/Proporal_JobPortal.docx`: project proposal.
- `resources/SRC_JobPortal.docx`: Software Requirements Specification.
- `docs/FINAL_REPORT.pdf` and `.docx`: final report.
- `docs/UML_DIAGRAMS.pdf` and `.docx`: UML diagram pack.
- `docs/PROJECT_DESIGN.md`: implementation-oriented design.
- `docs/TEST_PLAN.md`, `docs/QA_TEST_REPORT_CURRENT.md`, and
  `docs/REQUIREMENT_TRACEABILITY_CURRENT.md`: test and compliance evidence.
- `docs/API_REFERENCE.md`: implemented API routes.
- `docs/SRS_COMPLIANCE_REPORT_CURRENT.md`: status mapped to the supplied SRS.
- `docs/SUBMISSION_CHECKLIST.md`: soft-copy, hard-copy, and submission checklist.
- `docs/build-submission-pack.ps1`: regenerates the Word/PDF documents and UML
  PNGs on Windows with Microsoft Word and Edge installed.

GitHub repository: https://github.com/abrarul-hoque/CareerConnect

To regenerate the documents on Windows:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\docs\build-submission-pack.ps1
```

## Security notes

- Never commit `.env` files or Firebase service-account private keys.
- Rotate credentials if they were ever committed, shared, or exposed.
- Role claims are read by the application, but job routes do not consistently
  enforce a seeker/recruiter role allow-list. Treat server-side role
  authorization as follow-up work; navigation visibility is not authorization.
- Configure production API URLs, Firebase credentials, CORS origins, and
  MongoDB access through deployment settings before release.
