# JobPortal Project Analysis

> **Historical snapshot:** This pre-implementation analysis is retained for
> context and does not describe the current system. Several statements below
> are obsolete. Use [PROJECT_DESIGN.md](./PROJECT_DESIGN.md),
> [SRS_COMPLIANCE_REPORT_CURRENT.md](./SRS_COMPLIANCE_REPORT_CURRENT.md), and
> [QA_TEST_REPORT_CURRENT.md](./QA_TEST_REPORT_CURRENT.md) for the current
> implementation.

## 1. Purpose

This document records the implementation baseline before the JobPortal upgrade. It is based on the existing codebase and the official project documents:

- `rerources/SRC_JobPortal.pdf`
- `rerources/Proporal_JobPortal.pdf`

No implementation work is included in this phase.

## 2. Current System Summary

JobPortal is split into two applications:

- `JobPortal-client`: React 18, Vite 5, React Router, Tailwind CSS and DaisyUI.
- `JobPortal-server`: Node.js, Express, MongoDB Native Driver and a custom JWT cookie.

The implementation already provides public job browsing, Firebase login, private frontend routes, job posting, job editing/deletion, job application submission and basic pagination/category filtering.

## 3. Frontend Architecture

### Entry points

- `JobPortal-client/src/main.jsx`
- `JobPortal-client/src/components/Root/Root.jsx`

`main.jsx` owns the browser router and registers all page routes. `Root.jsx` renders the shared header, active route and footer.

### Route structure

| Route | Component | Access |
|---|---|---|
| `/` | `Home.jsx` | Public |
| `/allJobs` | `AllJobs.jsx` | Public |
| `/myJobs` | `MyJobs.jsx` | Private |
| `/postJob` | `AddJob.jsx` | Private |
| `/updateJob/:id` | `UpdateJob.jsx` | Private |
| `/job/:id` | `JobDetails.jsx` | Private by current implementation |
| `/userProfile` | `UserProfile.jsx` | Private |
| `/appliedJobs` | `AppliedJobs.jsx` | Private |
| `/login` | `Login.jsx` | Public |
| `/register` | `Register.jsx` | Public |
| `/blogs` | `Blogs.jsx` | Public |
| `/TokenBlog` | `TokenBlog.jsx` | Public |
| `/expressNest` | `ExpressBlog.jsx` | Public |

### Existing reusable UI

- Header and navigation
- Footer
- Job card
- Home banner
- “How It Works” section
- Testimonials
- Subscription section
- Authentication context/provider
- Private route wrapper
- React Toastify and SweetAlert2 feedback

### Frontend technical observations

- Native `fetch` and Axios are mixed.
- API URLs are repeated across many components.
- React Router loaders perform direct network requests.
- Data fetching and filtering are split between components and loaders.
- Some components contain stale imports and demo code.
- `App.jsx` is the unused Vite starter component.
- The application currently uses no TanStack Query or React Hook Form despite the project setup guidance.
- The lint configuration reports unused imports, missing prop validation and hook dependency problems.

## 4. Backend Architecture

The server is implemented in a single `JobPortal-server/index.js` file.

Responsibilities currently combined in that file include:

- Express setup
- CORS and cookie middleware
- JWT creation and verification
- MongoDB connection setup
- Collection selection
- Every API route
- Error handling
- Server startup

This architecture is workable for the first project version, but route and service separation will be required for secure authorization, testing and maintainability.

## 5. Authentication and Authorization Baseline

Firebase is used by the frontend for email/password and Google sign-in. The user profile is updated through Firebase.

The backend:

- accepts an email in `/jwt`
- signs a custom JWT
- stores the JWT in an HTTP-only cookie
- verifies the JWT only in `/appliedJobs`
- does not verify a Firebase ID token
- does not use Firebase Admin SDK
- does not enforce recruiter/job-owner roles

This is not a complete trust boundary. All authorization decisions must be moved to the server.

## 6. MongoDB Baseline

Database: `jobPortalDB`

Collections:

- `jobs`
- `appliedJobs`

The current job document mixes naming styles and stores dates and applicant totals inconsistently. The application has no MongoDB schema validator and no application unique index.

## 7. Existing Job Operations

Implemented:

- Create a job
- Read all jobs
- Read one job by ID
- Update a job
- Delete a job
- List jobs owned by the current frontend user
- Page jobs

Missing or unsafe:

- Server-side role checks
- Server-side ownership checks
- Server-side field validation
- Safe update behavior
- Consistent date fields
- Atomic CRUD/status changes
- Search at the database layer
- Accurate filtered counts

## 8. Existing Application Flow

The frontend submits:

- Job ID
- Job title
- Applicant email
- Resume link

The backend then inserts the application and increments `applicants_number`.

Problems:

- Duplicate applications are not prevented.
- Own-job application is checked only in the browser.
- Deadline is checked only in the browser.
- The application insert and count increment are not atomic.
- The current applied-jobs endpoint does not filter the MongoDB query correctly.
- Full application data is fetched where a smaller server-filtered result would be sufficient.

## 9. Search, Filtering and Pagination

Existing:

- Page size 5 or 10
- Previous/next buttons
- Page number buttons
- Search input
- Job-category tabs
- Applied-job category filter

Missing:

- Backend search implementation
- Search-aware counts
- Server category filtering
- Sorting
- Stable query parameters
- Loading and error handling for every state

## 10. Responsive and UX Baseline

The application uses responsive Tailwind/DaisyUI layouts and has mobile dropdown navigation. There are empty states and toast notifications.

Areas requiring cleanup:

- Fixed-width cards
- Branding inconsistencies
- Old page descriptions and names
- Malformed footer links
- Placeholder/demo components
- Profile field initial values
- Repeated notification patterns
- Lint and accessibility failures

## 11. Security Findings

Critical:

1. `/jwt` trusts client-submitted email.
2. Job update/delete endpoints do not verify ownership.
3. Job/application endpoints do not verify Firebase identity.
4. Duplicate applications are possible.
5. Own-job and deadline restrictions can be bypassed by direct API calls.
6. MongoDB credentials and JWT secret exist in a local `.env`.

High:

1. CORS origins are hard-coded.
2. API URLs are hard-coded.
3. Logging includes sensitive values such as tokens, cookies and emails.
4. No security headers or rate limiting.
5. No server-side URL validation.
6. No schema validation.
7. No automated authorization tests.

## 12. Deployment Baseline

Frontend README and production code indicate Netlify deployment.

Backend deployment is configured with Vercel in `JobPortal-server/vercel.json`.

Production risks:

- Environment variables must be recreated in each deployment provider.
- MongoDB connection behavior must be serverless-safe.
- CORS must include the final JobPortal frontend domain.
- Cookie settings must match the final frontend/backend domains.
- Firebase Admin credentials must not be committed.

## 13. Development Quality Baseline

- Frontend lint: 53 reported problems (50 errors, 3 warnings).
- No backend test script is implemented.
- No frontend test suite is configured.
- No CI workflow is present.
- No migration or seed mechanism is present.
- No API documentation or OpenAPI specification is present.

## 14. Recommended Upgrade Principles

1. Preserve existing routes and component structure unless a technical necessity requires a change.
2. Migrate network logic incrementally.
3. Add server authorization before expanding UI features.
4. Add database constraints before expanding application features.
5. Replace direct loaders with a stable API client.
6. Keep backward-compatible response fields during migration.
7. Add tests before replacing or removing legacy behavior.
8. Deploy each completed phase with a rollback point.
