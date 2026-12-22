# CSE 414 Software Engineering Lab

# Project Proposal

## JobPortal - A Modern Job Portal

**Submitted by**

- Mohammad AbrarulHoqueJubair (230312024)
- NafisulHoqueWasif (230312017)

**Institution / Department:** ______________________________________

**Submitted to:** _________________________________________________

**Submission date:** ______________________________________________

## 1. Introduction

Finding suitable employment and recruiting qualified candidates are often
fragmented activities. Job seekers must search across many sources, while
employers need a straightforward way to publish openings and review
applications. JobPortal brings job discovery, job posting, and application
tracking into a single responsive web application.

This proposal describes the project scope and the implementation delivered for
the CSE 414 Software Engineering Lab. The system uses Firebase Authentication,
an Express API, and MongoDB. The current implementation is a course-project
platform rather than a production hiring system.

## 2. Problem Statement

The project addresses the lack of a simple, centralized interface for
browsing job openings, posting opportunities, and applying with a resume or
portfolio link. A useful system must provide clear job details, searchable
listings, authenticated actions, and feedback when an application is
ineligible or duplicated.

## 3. Objectives

1. Provide registration and sign-in using email/password and Google.
2. Allow users to browse, search, filter, and paginate job listings.
3. Allow authenticated users to create and manage job listings.
4. Validate job ownership and application eligibility on the server.
5. Let applicants review their applications and download a summary.
6. Deliver a responsive interface with loading, empty, and error states.
7. Maintain traceable requirements, design, and test documentation.

## 4. Stakeholders and Users

- **Guest:** Browses public pages and job listings; must sign in to use private
  routes.
- **Authenticated account:** Maintains a profile, manages job posts, or applies
  for jobs, subject to the functions available in the interface.
- **Employer/job poster:** Creates and manages postings and reviews applicants.
- **Job seeker/applicant:** Searches listings, submits applications, and views
  personal application history.
- **Course instructor/examiner:** Reviews the project against the SRS and
  submission requirements.

The current system does not provide a separate administrator console. Although
the client reads role claims for navigation, server routes do not consistently
enforce distinct recruiter/seeker permissions. This limitation is documented
in the SRS compliance and final report.

## 5. Scope

### In scope

- Firebase email/password and Google authentication.
- Responsive home, job-listing, job-detail, profile, dashboard, and blog pages.
- Job listing creation, owner-scoped update/deletion, and applicant viewing.
- Title search, category filtering, and paginated listing presentation.
- Authenticated job application with a resume/portfolio URL.
- Server checks for identity, job ownership, deadline, duplicate applications,
  and applicant-count consistency.
- Application history, category filtering, and client-generated PDF summary.
- Light/dark theme preference.

### Out of scope

- In-app messaging and interview scheduling.
- Payment or premium listing features.
- Resume parsing, recommendations, or machine-learning matching.
- A production moderation or administrator dashboard.
- File hosting for resumes; applications store a URL.
- A separate MongoDB user-profile collection.

## 6. Proposed Solution

The browser client provides the user interface and uses Firebase Authentication
for account sign-in. For protected API calls, it sends a Firebase ID token as a
Bearer token. The Express server verifies the token with Firebase Admin,
performs request validation, and reads or writes MongoDB documents. The client
generates the application-summary PDF from data returned to the authenticated
user.

### Major user workflows

1. A user registers or signs in with email/password or Google.
2. The user browses jobs and searches by title or category.
3. A job poster creates a listing; the server records the identity from the
   verified token rather than trusting identity fields in the request body.
4. An authenticated applicant submits a resume/portfolio URL. The server
   checks the job, deadline, owner, and duplicate state before inserting the
   application and incrementing the applicant count in a transaction.
5. The poster reviews applicants for an owned job; an applicant views their
   application history and optionally downloads a PDF summary.

## 7. Software Process Model

The project follows an iterative and incremental Agile-style process. Work is
divided into independently reviewable areas such as authentication, job
management, applications, interface behavior, and documentation. Meaningful
Git commits provide a change history. The exact sprint dates and meeting
records are not specified in the supplied project materials and are therefore
not invented here.

## 8. Technology Stack

| Area | Technology |
|---|---|
| Client | React 18, Vite, React Router |
| Client data/forms | TanStack Query, React Hook Form |
| Styling | Tailwind CSS, DaisyUI |
| Authentication | Firebase Authentication |
| API | Node.js, Express |
| Token verification | Firebase Admin SDK |
| Persistence | MongoDB Native Driver |
| PDF export | jsPDF in the browser |
| Version control | Git and GitHub |
| Deployment configuration | Netlify/Vercel references; live deployment configuration is not verified by this review |

## 9. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Client-supplied identity could be forged | Derive the user identity from a Firebase ID token verified by the API. |
| Duplicate or ineligible applications | Check ownership, deadline, and existing applications server-side; use unique indexes and a transaction. |
| Exposed service-account or database credentials | Keep private credentials outside version control and rotate credentials that were exposed. |
| MongoDB transaction unsupported by deployment | Use a replica set or sharded deployment and verify transaction behavior before production use. |
| Role-specific controls are incomplete | Treat UI visibility as presentation only; add and test a server-side role policy before production use. |
| Production integrations are not fully tested | Use dedicated Firebase test accounts and an isolated MongoDB replica set for end-to-end testing. |

## 10. Deliverables

- React client and Express API source code.
- Project proposal and Software Requirements Specification.
- UML diagrams and implementation design.
- Requirement traceability, test plan, and QA report.
- Final report in Word and PDF formats.
- Repository and setup documentation.

## 11. Acceptance Summary

The current automated evidence includes 23 passing backend unit tests and
successful frontend build and lint commands. The automated test suite does not
replace a live Firebase/MongoDB end-to-end test. Refer to the QA report for
verified behavior, untested scenarios, and known limitations.

## References

- Project SRS: `resources/SRC_JobPortal.docx`
- Architecture and data design: `docs/PROJECT_DESIGN.md`
- Test evidence: `docs/QA_TEST_REPORT_CURRENT.md`
- Repository: https://github.com/abrarul-hoque/CareerConnect
