# CSE 414 Software Engineering Lab

# Final Project Report

## JobPortal - A Modern Job Portal

**Prepared by**

- Mohammad AbrarulHoqueJubair (230312024)
- NafisulHoqueWasif (230312017)

**Institution / Department:** ______________________________________  
**Submitted to:** _________________________________________________  
**Submission date:** ______________________________________________

**Project repository:** https://github.com/abrarul-hoque/CareerConnect  
**Report review date:** 20 December 2026

## Abstract

JobPortal is a responsive web application for job discovery, job-post
management, and job applications. The browser client is built with React and
Vite. An Express API uses MongoDB for job/application data and Firebase Admin
to verify Firebase Authentication ID tokens on protected routes. The system
supports email/password and Google sign-in, listing search and category
filtering, owner-scoped job management, applicant review, duplicate and
deadline checks, and a client-generated application-summary PDF.

The project has a working automated baseline: 23 server unit tests pass, and
the frontend build and lint commands pass. These results do not imply that
live Firebase authentication, a production database transaction, or a full
browser end-to-end workflow has been tested. Role-specific server
authorization and production configuration remain explicit follow-up work.

## 1. Introduction

### 1.1 Background

Job seekers and employers need a shared place to publish, find, and respond to
employment opportunities. A single portal can reduce friction by presenting
listing details, application deadlines, and a direct application workflow.

### 1.2 Problem

Without a centralized and accessible workflow, job listings and applications
can be difficult to discover and track. JobPortal addresses this problem with
searchable listings, owner-managed posts, and authenticated application
records.

### 1.3 Objectives

- Implement account registration and sign-in.
- Provide a responsive interface for browsing and managing job listings.
- Validate job ownership and application eligibility on the server.
- Keep application records and applicant counts consistent.
- Document requirements, design, tests, and known gaps for review.

## 2. Scope and Stakeholders

### In scope

- Firebase email/password and Google authentication.
- Public home, job-listing, and blog pages.
- Authenticated job detail, job management, profile, and application pages.
- Job post creation, owner-checked update/delete, and applicant viewing.
- Title search, category filtering, and paginated presentation.
- Application submission with a resume/portfolio URL.
- User-filtered application history and client-side PDF export.
- Light/dark theme preference and responsive layouts.

### Out of scope

- Messaging, interview scheduling, payments, and resume file uploads.
- AI/ML recommendations or resume parsing.
- A production administrator/moderation console.
- Full role-specific authorization for all job and application routes.

### Stakeholders

Guests, authenticated job posters, applicants/job seekers, and course
instructors/examiners. The application does not implement a separate admin
dashboard.

## 3. System Design

### 3.1 Architecture

The React client communicates with the Express REST API. Firebase
Authentication manages user sign-in; protected API requests carry a Firebase
ID token. The API verifies the token with Firebase Admin, derives identity
from the verified claims, and accesses MongoDB. jsPDF creates the application
summary in the browser.

![JobPortal component architecture](uml/component-architecture.png)

### 3.2 Main Components

- **React client:** Routes, page layouts, forms, job cards, application
  history, theme behavior, and PDF export.
- **AuthProvider:** Firebase account creation, sign-in, Google sign-in,
  profile updates, sign-out, and auth-state observation.
- **API service:** Adds Bearer ID tokens and refreshes a token once after a
  401 response.
- **Express API:** Job routes, authentication middleware, input/date
  validation, application service, CORS, and health endpoint.
- **Firebase Admin:** Verifies ID tokens and provides trusted user claims.
- **MongoDB:** Stores job and application data in `jobPortalDB`.

### 3.3 Data Design

The implemented database uses two collections:

- `jobs`: listing content, owner identity, dates, salary text, category, and
  applicant count. Current code uses legacy-compatible names such as
  `job_title`, `application_deadline`, and `applicants_number`.
- `appliedJobs`: job ID, job snapshot, verified applicant identity, resume
  URL, and application timestamp.

Firebase Authentication stores account profiles. There is no separate
MongoDB `users` collection. Partial unique indexes guard duplicate
applications by job plus Firebase UID or legacy email.

![JobPortal data model](uml/data-model.png)

### 3.4 Application Workflow

An authenticated user submits a job ID and resume/portfolio URL. The API
validates identity and input, checks that the job exists, rejects the owner
and expired deadlines, checks for a duplicate, and then inserts the
application and increments the applicant count in one MongoDB transaction.
Duplicate-index conflicts return a conflict response.

![Apply for a job activity](uml/apply-activity.png)

## 4. Implemented Functionality

1. **Authentication:** Email/password and Google sign-in through Firebase;
   API verifies Firebase ID tokens for protected actions.
2. **Job discovery:** Home and All Jobs views, title search, category filter,
   page-size selection, and previous/next pagination.
3. **Job posting:** Authenticated create form with validated required fields
   and normalized posting/deadline dates.
4. **Job management:** User's posts, update and delete actions, deletion
   confirmation, and server-side owner checks.
5. **Applicant review:** Owner-only endpoint and page with applicant name,
   email, resume/portfolio link, and application time.
6. **Applications:** Resume URL validation, own-job/deadline/duplicate
   prevention, atomic application/count transaction, and authenticated
   application listing.
7. **PDF summary:** Browser creates a downloadable summary for the current
   filtered application list.
8. **Supporting UI:** Profile page, blogs, responsive layout, theme
   persistence, loading/error/empty states, and a safe not-found page.

![JobPortal use cases](uml/use-case.png)

## 5. Technology Stack

| Layer | Technologies |
|---|---|
| Client | React 18, Vite, React Router |
| Client state/forms | TanStack Query, React Hook Form |
| Presentation | Tailwind CSS, DaisyUI |
| Identity | Firebase Authentication, Firebase Admin SDK |
| API | Node.js, Express |
| Database | MongoDB Native Driver |
| PDF export | jsPDF |
| Source control | Git, GitHub |

## 6. Security and Reliability

### Implemented protections

- Firebase ID tokens are verified on protected API routes.
- Owner identity is derived from verified claims for newly created jobs.
- Job update/delete and applicant-list routes check ownership.
- Application requests validate the resume URL, job ID, deadline, owner, and
  duplicate state.
- Unique partial indexes and a MongoDB transaction protect application/count
  consistency.
- Secrets are expected in environment/deployment configuration and are not
  part of the client source.

### Remaining risks

- The API defines role middleware, but job/application routes do not
  consistently enforce a recruiter/seeker allow-list. Hiding a link in the
  UI is not an authorization control.
- The project has a local service-account credential file excluded from the
  repository. Rotate its key if it was exposed or used beyond the local
  environment; use managed deployment secrets or workload identity.
- MongoDB transaction behavior must be tested on a replica set or sharded
  deployment.
- CORS allow-list, Firebase project identity, MongoDB access, and deployment
  settings require environment-specific verification.
- Legacy job records can use older identity/date fields and may contain
  expired deadlines.

## 7. Verification and Results

### Automated checks run for this report

- `JobPortal-server`: `npm test` — **23 tests passed, 0 failed**.
- `JobPortal-client`: `npm run build` — **passed**. Vite reported a
  dependency `eval` warning and a generated JavaScript chunk larger than
  500 kB.
- `JobPortal-client`: `npm run lint` — **passed**.

### Evidence limits

The backend tests use isolated/mocked service dependencies for key application
rules. This review did not perform a live Firebase account operation, a
production database write, a real replica-set transaction, or a full
authenticated browser end-to-end run. Prior QA notes record representative
browser/API smoke checks; see `docs/QA_TEST_REPORT_CURRENT.md` for the individual
results and limits.

### Version-control check

The reviewed Git history contains 22 commits touching the current and legacy
client paths and 24 touching the current and legacy server paths, exceeding
the counts stated in the supplied SRS. The group should ensure the GitHub
branch used for submission contains the final documentation and meaningful
commit messages.

## 8. Limitations and Future Work

1. Confirm the recruiter/seeker role model and apply server-side role
   authorization consistently.
2. Add Firebase-backed browser end-to-end tests with dedicated test accounts.
3. Run integration and concurrency tests against a disposable MongoDB replica
   set.
4. Verify production CORS, credentials, API URL, Firebase project, and
   deployment health.
5. Migrate legacy job/application fields and review expired job records.
6. Consider server-side search/pagination for larger job datasets.
7. Reduce the production JavaScript bundle and review the dependency warning.

## 9. Conclusion

JobPortal implements the core course-project workflow for job discovery,
posting, and applications using a modern React/Express/Firebase/MongoDB stack.
The current automated checks pass, and key server-side application safeguards
are covered by unit tests. The system should not be represented as production
ready until role enforcement, live integration tests, and deployment
configuration have been completed.

## Appendix A. Submission Repository

GitHub: https://github.com/abrarul-hoque/CareerConnect

## Appendix B. Supporting Documents

- Proposal: `resources/Proporal_JobPortal.docx`
- SRS: `resources/SRC_JobPortal.docx`
- UML: `docs/UML_DIAGRAMS.pdf`
- Design: `docs/PROJECT_DESIGN.md`
- Test plan: `docs/TEST_PLAN.md`
- QA report: `docs/QA_TEST_REPORT_CURRENT.md`
- Traceability: `docs/REQUIREMENT_TRACEABILITY_CURRENT.md`
