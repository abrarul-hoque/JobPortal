# JobPortal Requirement Traceability

> **Archived matrix:** This provisional pre-implementation matrix uses
> non-authoritative IDs and stale implementation statuses. The current matrix
> is [REQUIREMENT_TRACEABILITY_CURRENT.md](./REQUIREMENT_TRACEABILITY_CURRENT.md),
> based on the requirement IDs in `resources/SRC_JobPortal.docx`.

> **Historical baseline:** This was the provisional pre-implementation matrix. Its initial statuses are superseded by the implementation QA in [QA_TEST_REPORT.md](./QA_TEST_REPORT.md) and [SRS_COMPLIANCE_REPORT.md](./SRS_COMPLIANCE_REPORT.md). IDs below were provisional and were not extracted from the official PDFs.

## Status Definitions

- **Completed**: Implemented and currently usable.
- **Partially Completed**: User-visible implementation exists but security, validation or server behavior is incomplete.
- **Missing**: No implementation found.
- **Provisional**: The official PDF text could not be machine-extracted in the analysis environment; implementation should be validated against the PDF before development.

## Traceability Matrix

| Requirement ID | Requirement | Existing Implementation | Status | Files | Planned Implementation | Test Requirement |
|---|---|---|---|---|---|---|
| FR-AUTH-1 | Email/password registration | Firebase registration and profile update | Completed | `src/components/pages/Register.jsx`, `src/components/AuthProvider/AuthProvider.jsx` | Add server-side profile creation and stronger validation | Duplicate email, weak password, successful registration |
| FR-AUTH-2 | Google authentication | Google popup login | Completed | `src/components/AuthProvider/AuthProvider.jsx`, `src/components/pages/Login.jsx` | Keep Google provider and create server profile on first login | New Google user, existing Google user, popup cancellation |
| FR-AUTH-3 | Authentication state persistence | Firebase `onAuthStateChanged` | Completed | `src/components/AuthProvider/AuthProvider.jsx` | Replace custom cookie bootstrap with verified ID token | Reload, logout, expired token |
| FR-AUTH-4 | Private route protection | `PrivateRoute` checks Firebase user | Partially Completed | `src/components/PrivateRoute/PrivateRoute.jsx` | Add server authorization and optional role-aware routes | Anonymous, authenticated, wrong role |
| FR-AUTH-5 | Backend identity verification | Custom JWT only | Missing | `JobPortal-server/index.js` | Verify Firebase ID tokens with Firebase Admin | Valid, expired, invalid and missing token |
| FR-AUTH-6 | Password reset | Not confirmed in implementation or visible proposal | Provisional | `Register.jsx`, `Login.jsx` | Implement only if present in approved SRS | Requested, valid and invalid reset email |
| FR-ROLE-1 | Recruiter/employer role | No role model found | Missing | `AuthProvider.jsx`, backend `index.js` | Define role field and server authorization | Job post/update/delete by recruiter and seeker |
| FR-ROLE-2 | Job seeker role | All authenticated users can act as seekers | Partially Completed | `AuthProvider.jsx`, `JobDetails.jsx` | Add explicit seeker role and application permissions | Seeker apply, recruiter apply policy |
| FR-ROLE-3 | Administrator role | No implementation found | Provisional | Backend and frontend | Implement only if required by approved SRS | Moderation/administration permissions |
| FR-PROFILE-1 | Create/manage profile | Name/photo update exists | Completed | `src/components/pages/UserProfile.jsx` | Synchronize Firebase profile with MongoDB profile | Create, update, unauthorized update |
| FR-PROFILE-2 | View account metadata | Basic name/email/photo view exists | Partially Completed | `UserProfile.jsx`, `Header.jsx` | Add server-backed profile fields | Profile load and refresh |
| FR-PROFILE-3 | Resume/profile documents | Resume URL exists only in applications | Missing | `JobDetails.jsx`, `appliedJobs` | Add profile resume URL only if required by SRS | URL validation and authorization |
| FR-JOB-1 | Browse all jobs | `/jobs`, `/allJobs` implemented | Completed | `AllJobs.jsx`, `index.js` | Add server pagination and status filtering | Public browse, empty, first/last page |
| FR-JOB-2 | Job details | Details page implemented | Completed | `JobDetails.jsx`, `index.js` | Keep public/private status as approved | Existing, missing and malformed ID |
| FR-JOB-3 | Post a job | POST `/jobs` and form exist | Partially Completed | `AddJob.jsx`, `index.js` | Add recruiter role, server validation and ownership | Valid, invalid, unauthorized, duplicate |
| FR-JOB-4 | Update own job | Frontend update page exists | Partially Completed | `UpdateJob.jsx`, `index.js` | Verify server ownership and preserve fields | Owner, wrong owner, missing job |
| FR-JOB-5 | Delete own job | Frontend delete exists | Partially Completed | `MyJobs.jsx`, `index.js` | Verify ownership and choose soft deletion | Owner delete, unauthorized delete, missing job |
| FR-JOB-6 | View my posted jobs | Frontend filters loaded jobs | Partially Completed | `MyJobs.jsx`, `main.jsx` | Add authenticated `/jobs/mine` endpoint | Own jobs, no jobs, wrong user |
| FR-JOB-7 | Job category | Free-text/category tabs exist | Partially Completed | `JobCategory.jsx`, `AddJob.jsx`, `AppliedJobs.jsx` | Add controlled category enum | Valid category, invalid category, zero results |
| FR-JOB-8 | Job description/responsibilities/reasons | Form fields exist | Completed | `AddJob.jsx`, `UpdateJob.jsx`, `JobDetails.jsx` | Enforce sizes and required fields | Boundary lengths and missing fields |
| FR-JOB-9 | Posting date/deadline | DatePickers and fields exist | Partially Completed | `AddJob.jsx`, `UpdateJob.jsx`, `JobDetails.jsx` | Store BSON dates and validate deadline >= posting date | Past date, equal date, future date |
| FR-JOB-10 | Salary information | Free-text salary field exists | Partially Completed | Job forms and cards | Prefer min/max/currency or preserve legacy display | Positive, missing and invalid salary |
| FR-JOB-11 | Job status | No status field | Missing | Job collections and UI | Add `draft`, `published`, `closed`, `archived` if SRS requires | Status transitions and public visibility |
| FR-JOB-12 | Applicant count | `$inc` updates count | Partially Completed | `index.js`, `JobDetails.jsx` | Derive from successful applications atomically | Concurrent applications, duplicate and rollback |
| FR-SRCH-1 | Search by job title | Search input exists; backend ignores query | Partially Completed | `AllJobs.jsx`, `index.js` | Implement server search and search-aware count | Case, partial match, empty, special characters |
| FR-SRCH-2 | Category filter | Browser tabs/filter exist | Partially Completed | `JobCategory.jsx`, `AppliedJobs.jsx` | Move job filters to API | Each category and combinations |
| FR-SRCH-3 | Location filter | Location not currently represented | Missing | Job documents, UI | Add location only if SRS/proposal requires it | Exact/partial location, no location |
| FR-SRCH-4 | Job type filter | Category acts as job type | Partially Completed | `JobCategory.jsx` | Define category/job type explicitly | All types, invalid type |
| FR-SRCH-5 | Pagination | 5/10 page size exists | Completed | `AllJobs.jsx`, `index.js` | Add server `page`, `limit`, `total`, `totalPages` | First, middle, last, page beyond total |
| FR-SRCH-6 | Sorting | No stable sort | Missing | `AllJobs.jsx`, `index.js` | Add posting date and title sorting | Default, ascending and descending |
| FR-APP-1 | Apply for a job | Application modal and POST endpoint exist | Partially Completed | `JobDetails.jsx`, `index.js` | Add authenticated and validated server flow | Valid application, invalid resume, expired deadline |
| FR-APP-2 | Prevent own-job application | Browser check exists | Missing on server | `JobDetails.jsx`, `index.js` | Compare authenticated UID/email to `ownerUid` | Owner, different seeker |
| FR-APP-3 | Prevent expired application | Browser check exists | Missing on server | `JobDetails.jsx`, `index.js` | Compare server deadline with server time | Before, at and after deadline |
| FR-APP-4 | Prevent duplicate application | No implementation | Missing | `index.js`, MongoDB | Unique compound index and conflict response | Same job twice, concurrent retry |
| FR-APP-5 | View applied jobs | Browser filtering exists | Partially Completed | `AppliedJobs.jsx`, `main.jsx`, `index.js` | `/applications/mine` with server filtering | Own applications, no applications, category |
| FR-APP-6 | Application status | No status field | Missing | Application collection | Add status only if SRS requires it | Submitted, reviewed, accepted, rejected |
| FR-APP-7 | Resume link | Resume link submitted | Partially Completed | `JobDetails.jsx`, `index.js` | Validate allowed URL format and user ownership | HTTP, HTTPS, malformed, private value |
| FR-BLOG-1 | Blog/resource pages | Static blog pages exist | Completed | `Blogs.jsx`, `TokenBlog.jsx`, `ExpressBlog.jsx` | Preserve routes and improve content metadata | Navigation and page rendering |
| FR-BRAND-1 | JobPortal branding | UI still says Job Portal/Abrar in several places | Partially Completed | Header, footer, titles, README | Replace with JobPortal consistently | Visual and metadata checks |
| FR-RESP-1 | Responsive interface | Tailwind/DaisyUI layouts exist | Partially Completed | All page/layout/CSS files | Fix overflow and test breakpoints | 320px, tablet and desktop |
| FR-NOTIFY-1 | Loading/error/success feedback | Toast and SweetAlert used | Partially Completed | Several page components | Standardize feedback | Loading, empty, error and success |
| NFR-1 | Performance | Basic pagination | Partially Completed | `AllJobs.jsx`, `index.js` | Server pagination and indexes | 10k record benchmark |
| NFR-2 | Reliability | MongoDB operations | Partially Completed | `index.js` | Transactions, startup checks and graceful shutdown | Database interruption and rollback |
| NFR-3 | Security | Partial cookie auth | Partially Completed | Server and auth components | Firebase verification, authorization and validation | Security and unauthorized tests |
| NFR-4 | Maintainability | Monolithic server | Partially Completed | `JobPortal-server/index.js` | Module separation without architecture rewrite | Unit/integration module test |
| NFR-5 | Testing | No working test suite | Missing | Package scripts | Add module and API tests | Required per module |
| NFR-6 | Deployment | Netlify/Vercel references | Partially Completed | README and `vercel.json` | Environment separation and health checks | Preview and production smoke test |

## SRS/Proposal Items Requiring Written Confirmation

The following should be validated against the official PDF text before implementation starts:

- Exact functional requirement IDs and wording.
- Whether recruiters and seekers are separate roles.
- Whether administrators are in scope.
- Whether job details are public.
- Whether location is a first-class field.
- Whether application status workflow is required.
- Whether employers may have a separate dashboard.
- Whether resume upload or only resume URL is required.
- Whether email verification/reset is required.
