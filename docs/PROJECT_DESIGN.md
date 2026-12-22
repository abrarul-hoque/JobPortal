# JobPortal Project Design

**Design baseline reviewed:** 20 December 2026

## 1. System Context

JobPortal is a browser-based React application backed by an Express API and
MongoDB. Firebase Authentication handles account registration and sign-in.
Firebase Admin verifies ID tokens on protected API routes. The client creates
the application-summary PDF locally with jsPDF.

See the rendered diagrams in [UML_DIAGRAMS.pdf](./UML_DIAGRAMS.pdf) or
[UML_DIAGRAMS.md](./UML_DIAGRAMS.md).

## 2. Component Design

### Browser client

- `src/main.jsx` defines routes and installs `AuthProvider`,
  `QueryClientProvider`, and the shared route shell.
- `AuthProvider` wraps Firebase registration, sign-in, Google sign-in, profile
  updates, sign-out, and auth-state observation.
- `src/services/api.js` builds API requests and refreshes the Firebase ID token
  once after a 401 response.
- Page components implement job browsing, job CRUD, applications, profile,
  blogs, and application-summary export.
- TanStack Query handles selected remote reads and mutation invalidation.

### API server

- `index.js` configures Express, CORS, JSON parsing, database collections,
  indexes, health routes, and API routes.
- `src/firebaseAdmin.js` initializes Firebase Admin using an environment
  service-account JSON value or application-default credentials.
- `src/middleware/firebaseAuth.js` verifies Bearer ID tokens and attaches
  verified identity claims to the request.
- `src/jobValidation.js` validates job payloads and allowed categories.
- `src/utils/dateUtils.js` normalizes supported job-date formats.
- `src/applicationService.js` owns application validation, owner checks,
  duplicate handling, applicant listing, and transactional application/count
  updates.

## 3. Deployment and Trust Boundaries

```text
Browser ── Firebase Authentication ──> Firebase
   │
   └── HTTPS API request + Firebase ID token ──> Express API
                                                   │ verifies token
                                                   │
                                                   └── MongoDB jobPortalDB
```

The API must treat all request bodies as untrusted. Authenticated identity is
derived from the verified token. Job modification and applicant-list
authorization use the job owner UID or legacy owner email. The applicant
service uses the verified applicant identity and does not rely on client-
supplied email for ownership or duplicate checks.

No separate MongoDB users collection is implemented. Firebase custom role
claims are read by the client and middleware, but job/application routes do not
consistently apply `requireRole`. This leaves a role-policy gap: authenticated
identity and resource ownership are not the same as recruiter/seeker
authorization.

## 4. Route and Access Design

| Route | Access intent | Notes |
|---|---|---|
| `/` | Public | Home and shared shell |
| `/allJobs` | Public | Client loads `/jobs`, then filters and paginates locally |
| `/job/:id` | Authenticated | Detail route is wrapped by `PrivateRoute` |
| `/postJob` | Authenticated | API verifies token; no server role allow-list |
| `/myJobs` | Authenticated | API filters by verified owner identity |
| `/updateJob/:id` | Authenticated | API checks owner UID/email |
| `/job/:id/applicants` | Authenticated | API checks owner UID/email before listing applicant data |
| `/appliedJobs` | Authenticated | API filters applications by verified seeker UID/email |
| `/userProfile` | Authenticated | Firebase profile UI |
| `/login`, `/register`, `/blogs` | Public | Firebase account pages and static blog content |

## 5. Data Design (As Implemented)

### `jobs`

New listings use legacy-compatible fields:

```text
_id: ObjectId
ownerUid: string
ownerEmail: string
ownerName: string
job_banner: string
job_title: string
job_category: "On Site" | "Remote" | "Hybrid" | "Part-Time"
job_description: string
job_responsibilities: string
why_work_with_us: string
posting_date: string
application_deadline: string
salary_range: string
applicants_number: number
```

Older records may use `userEmail` and `userName` and may have differing date
representations.

### `appliedJobs`

```text
_id: ObjectId
jobId: string
job_title: string
job_category: string
salary_range: string
appliedUser: verified email
seekerUid: verified Firebase UID
applicantName: verified Firebase name or email-local-part fallback
applicantEmail: verified email
resumeLink: validated HTTP(S) URL
appliedAt: Date
```

The server creates partial unique compound indexes for `(jobId, seekerUid)`
and `(jobId, appliedUser)` where these identity fields exist.

## 6. API Design

The current implemented route table is maintained in
[API_REFERENCE.md](./API_REFERENCE.md). Routes of particular
importance include:

- `GET /health`
- `GET /jobs`, `GET /job/:id`, `GET /pagedJobs`, `GET /jobCount`
- `POST /jobs`, `GET /jobs/mine`, `PUT /job/:id`, `DELETE /job/:id`
- `GET /job/:id/applicants`
- `POST /applyJob`, `GET /appliedJobs`
- `POST /jwt` (disabled legacy endpoint; responds 410), `POST /logout`

## 7. Application Transaction

For `POST /applyJob`, the server validates the verified user, job ID, resume
URL, job existence, job ownership, deadline, and duplicate state. It then
inserts the application and increments `applicants_number` within one MongoDB
transaction. A duplicate-key conflict maps to HTTP 409. This behavior is
covered by mocked service tests; a live replica-set transaction has not been
verified in this review.

## 8. Known Design Constraints

- Job listings are fetched as a collection by the current All Jobs client;
  search/category filtering and page slicing are client-side despite the
  separate `/pagedJobs` endpoint.
- Legacy database field names and older records remain in use.
- Role middleware exists, but routes need a confirmed role matrix and
  consistent server-side enforcement.
- MongoDB transactions require a replica set or sharded cluster.
- Deployment CORS, domains, credentials, and Firebase identity must be
  verified for each environment.
