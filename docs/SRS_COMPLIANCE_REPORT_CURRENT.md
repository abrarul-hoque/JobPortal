# JobPortal SRS Compliance Report

**Reviewed:** 20 December 2026  
**Requirement source:** `resources/SRC_JobPortal.docx`, revision 1.1

This report maps the identifiers in the supplied SRS to the current
implementation and available evidence. “Implemented” does not mean a live
production integration has been tested. See `QA_TEST_REPORT_CURRENT.md` for
evidence boundaries.

## Status Key

- **Implemented; unit verified:** Code exists and focused backend unit tests
  exercise the behavior.
- **Implemented; runtime unverified:** Code/UI exists, but live Firebase,
  authenticated browser, or database integration was not run.
- **Partial:** A requirement exists in part, has evidence limits, or depends on
  data/configuration.
- **Not verified:** No sufficient evidence is available to claim acceptance.

## Functional Requirements

| SRS ID | Requirement area | Implementation / evidence | Status |
|---|---|---|---|
| FR-1.1 | Registration with name, email, password, photo URL | Firebase email/password account creation; profile name/photo updated in client. No live account creation test. | Implemented; runtime unverified |
| FR-1.2 | Email/password sign-in | Firebase sign-in UI and auth-state observer exist. No live credential test. | Implemented; runtime unverified |
| FR-1.3 | Google sign-in | Firebase Google popup flow exists. Provider configuration and live popup not tested. | Implemented; runtime unverified |
| FR-1.4 | Authentication feedback | Toast success/error behavior exists in login and registration pages. | Implemented; runtime unverified |
| FR-2.1 | Main navigation links | Header links exist; profile is reached through the signed-in profile control. | Implemented |
| FR-2.2 | Auth-dependent links/profile and guest login | Client navigation depends on Firebase user/role state. Role defaults differ between client and server; server authorization remains the authority. | Partial |
| FR-2.3 | Footer details and no footer on 404 | Shared footer exists and the not-found route is outside it, but required copyright, contact, social, and address details are incomplete. | Partial |
| FR-3.1 | Home banner with title-search bar | Banner has heading, description, and Explore Jobs button; its search bar is commented out. Title search exists on All Jobs, not in the home banner. | Partial |
| FR-3.2 | Job category navigation | All Jobs, On Site, Remote, Hybrid, and Part-Time categories are represented. | Implemented |
| FR-3.3 | Job-card content and minimum category examples | Cards render listing fields. Number of records available per category depends on database contents and is not guaranteed by code. | Partial |
| FR-3.4 | Two supporting home sections | How It Works, Recent Jobs, testimonials, and subscription sections are present. | Implemented |
| FR-4.1 | Listing table and details action | Desktop table and mobile cards show listing fields/details. | Implemented |
| FR-4.2 | Search by job title | Client filters the fetched jobs by title. | Implemented |
| FR-4.3 | Pagination | Client-side page slicing and controls are implemented; API pagination also exists but is not used by this page. | Implemented |
| FR-4.4 | Create job form and fields | Authenticated form/API validate listing fields; server derives owner identity and initializes applicant count. | Implemented; unit validation verified |
| FR-4.5 | My Jobs, update/delete, confirmation | Owner-filtered API, delete confirmation, and owner-checked mutation exist. Live two-user test not run. | Implemented; runtime unverified |
| FR-4.6 | Update listing | Authenticated API update checks UID/legacy owner email and validates payload. | Implemented; runtime unverified |
| FR-5.1 | Job details page | Private route displays job and employer details. | Implemented |
| FR-5.2 | Guest redirect and return after sign-in | PrivateRoute and login navigation state implement this behavior; full live auth return flow not rerun. | Implemented; runtime unverified |
| FR-5.3 | Apply action opens form | Application dialog is present on job details. | Implemented |
| FR-5.4 | Read-only identity and resume URL | UI displays user identity read-only; server persists verified identity and validates HTTP(S) URL. | Implemented; URL unit verified |
| FR-5.5 | Store application and increment count once | Service uses a MongoDB transaction; mocked service tests cover successful insert/count update and failures. | Implemented; unit verified |
| FR-5.6 | Reject expired and self-owned applications | Service checks owner and deadline; focused tests pass. | Implemented; unit verified |
| FR-5.7 | User's own application list | Protected endpoint queries by verified UID/email. Unit test covers verified identity query. | Implemented; unit verified |
| FR-5.8 | Filter applications by category | Applied Jobs page filters the returned authenticated list. | Implemented; browser integration not verified |
| FR-6.1 | Technical blog pages | Static blog routes/components exist. | Implemented |
| FR-6.2 | Safe 404 without shared shell | NotFound component and route error element exist; prior browser smoke recorded safe text. | Implemented; prior smoke evidence |

## Non-Functional Requirements

| SRS ID | Requirement | Evidence and gap | Status |
|---|---|---|---|
| NFR-1 | Performance/loading feedback | Loading states and pagination exist. No performance benchmark; All Jobs currently downloads the full job list. | Partial |
| NFR-2 | Token verification and secret handling | Firebase Admin verifies ID tokens; protected routes require Bearer tokens. A local service-account file is excluded by `.gitignore`; rotate if exposed and configure managed secrets. Role authorization is incomplete. | Partial |
| NFR-3 | Usability | Toasts, dialogs, loading/error/empty states, and common navigation exist. No formal usability evaluation. | Partial |
| NFR-4 | Responsive layouts | Responsive classes and a prior single-width browser check are recorded. Full device/route matrix is outstanding. | Partial |
| NFR-5 | Maintainability/documentation | Client/server folders, reusable service/middleware modules, tests, and docs exist. Server route registration remains concentrated in `index.js`. | Partial |

## Verification Summary

- Backend unit tests: **23 passed**.
- Frontend production build: **passed**, with large-chunk and dependency
  `eval` warnings.
- Frontend lint: **passed**.
- Live Firebase sign-in and authenticated browser workflows: **not run** for
  this review.
- Real MongoDB transaction/concurrency tests: **not run**.
- Production deployment validation: **not run**.

## Highest-Priority Follow-up

1. Define and enforce recruiter/seeker permissions on the server.
2. Test authentication and ownership using dedicated Firebase accounts.
3. Run successful, duplicate, deadline, and concurrent applications on an
   isolated MongoDB replica set.
4. Configure and verify production Firebase, MongoDB, CORS, and API settings.
5. Review legacy listings and data before any production migration.
