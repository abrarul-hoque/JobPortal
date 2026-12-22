# JobPortal Requirement Traceability

This matrix uses the functional and non-functional requirement IDs in
`resources/SRC_JobPortal.docx`. Verification status is based on
`docs/SRS_COMPLIANCE_REPORT_CURRENT.md` and `docs/QA_TEST_REPORT_CURRENT.md`.

| SRS requirement | Implementation evidence | Test evidence / limitation |
|---|---|---|
| FR-1.1 | Firebase account creation and profile update | Live registration not tested |
| FR-1.2 | Firebase email/password sign-in | Live login not tested |
| FR-1.3 | Firebase Google popup flow | Live provider/configuration not tested |
| FR-1.4 | Toast feedback in auth pages | UI inspection; no live auth error run |
| FR-2.1 | Shared navigation and profile control | Browser smoke recorded public routes |
| FR-2.2 | Auth/role-aware nav rendering | Role defaults differ; UI visibility is not server authorization |
| FR-2.3 | Footer/contact details and standalone not-found page | 404 is standalone, but footer is missing required copyright, contact, social, and address details |
| FR-3.1 | Home banner with job-title search bar | Banner has Explore Jobs only; title search is on All Jobs |
| FR-3.2 | Category selector/components | Categories present |
| FR-3.3 | Job card displays available listing data | Minimum two per category depends on data |
| FR-3.4 | How It Works, Recent Jobs, testimonials, subscribe | Component inspection |
| FR-4.1 | Responsive listing table/cards and details link | Prior smoke only |
| FR-4.2 | Client-side title filtering | Prior browser smoke: match/no-match |
| FR-4.3 | Client-side page slicing and controls | Prior browser smoke: next/previous |
| FR-4.4 | Job form, server validation, token-derived owner | Validation tests pass; no live write |
| FR-4.5 | Owner query, delete confirmation, mutation | No authenticated two-user integration |
| FR-4.6 | Owner-checked `PUT /job/:id` | No authenticated live update |
| FR-5.1 | Private job details route | UI present |
| FR-5.2 | Login redirect/return state | Not rerun with Firebase test account |
| FR-5.3 | Application dialog | UI present |
| FR-5.4 | Read-only identity; validated resume/portfolio URL | URL validation unit tests pass |
| FR-5.5 | MongoDB transaction inserts application/increments count | Mock transaction unit tests pass; real DB pending |
| FR-5.6 | Owner and deadline checks in service | Unit tests pass for owner and expired deadline |
| FR-5.7 | Verified UID/email filtering on `/appliedJobs` | Identity query unit test passes |
| FR-5.8 | Category filter in Applied Jobs | Code exists; authenticated browser test pending |
| FR-6.1 | Static blog routes | Components exist |
| FR-6.2 | NotFound component/error route | Prior browser smoke recorded safe page |
| NFR-1 | Loading states and pagination | No performance benchmark; listing page loads all records |
| NFR-2 | Firebase Admin token checks, protected routes | Unit tests pass; role enforcement/configuration gaps remain |
| NFR-3 | Feedback, empty/error states | No formal usability study |
| NFR-4 | Responsive CSS/layouts | Only representative narrow viewport recorded |
| NFR-5 | Modular client/server, test/docs | `npm test`, `npm run build`, and `npm run lint` pass |
