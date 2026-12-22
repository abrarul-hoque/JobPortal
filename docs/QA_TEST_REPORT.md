# JobPortal QA Test Report

> **Archived QA snapshot:** The automated counts and lint result below are
> from an earlier review and have been superseded. Current results are in
> [QA_TEST_REPORT_CURRENT.md](./QA_TEST_REPORT_CURRENT.md): 23 backend tests
> pass, and frontend build and lint pass. Browser checks in this older report
> are historical, not re-run during the documentation refresh.

## Scope and evidence

This review covers the 20 QA areas in the request. The browser checks used the local Vite application and local Express API. API reads used the configured MongoDB data; QA did not create, update, delete, or apply to any job. The server startup did create/ensure its configured indexes.

The official source documents are [SRC_JobPortal.pdf](../rerources/SRC_JobPortal.pdf) and [Proporal_JobPortal.pdf](../rerources/Proporal_JobPortal.pdf). Their exact requirement text and IDs could not be reliably extracted in this environment. Accordingly, the test IDs below are QA IDs, not claimed official SRS IDs; see [SRS_COMPLIANCE_REPORT.md](./SRS_COMPLIANCE_REPORT.md) for the limitation.

**Result semantics:** “Pass (unit)” means only the isolated service/middleware tests passed. It does not imply a browser-to-Firebase-to-live-MongoDB end-to-end test. “Not run” means no result is claimed.

## Results

| Requirement ID | Test case | Expected result | Actual result | Pass/Fail | Identified issue | Recommended fix |
|---|---|---|---|---|---|---|
| QA-01 | Email/password registration and login | A new user can register, log in, and receive clear errors for invalid credentials. | Login and registration forms rendered with email/password fields. No account was created and neither Firebase operation was submitted; no test account was available. | Not run | Firebase round trip and error cases remain unverified. | Use a dedicated Firebase test project/account and run success, duplicate-email, invalid-password, and invalid-login cases. |
| QA-02 | Google authentication | Google sign-in completes and handles cancellation/failure. | Google sign-in button rendered on Login. No popup was launched and no Google account was used. | Not run | Provider configuration and popup behavior remain unverified. | Test successful sign-in, cancellation, and provider/configuration failure in the test project. |
| QA-03 | Protected frontend/backend routes | Anonymous users are redirected or rejected; signed-in state survives reload. | Direct anonymous navigation to `/appliedJobs` redirected to `/login`; unauthenticated `GET /jobs/mine` and `GET /appliedJobs` returned 401. Authenticated reload persistence was not exercised. | Pass (anonymous cases only) | Authenticated reload behavior is supported by the Firebase observer in code, but not proven in a live session. | Add an authenticated browser test that reloads each private route and then verifies logout redirects. |
| QA-04 | Job creation | Valid authenticated employer data is stored; client-supplied identity cannot override verified identity. | Not submitted to avoid changing database records without a test account. Code inspection found employer name was previously discarded; the API now stores name/email from verified Firebase claims. The final claim-to-Mongo path was not exercised. | Not run | Persisted employer-name behavior is not integration-tested. | Verify create/read with a disposable authenticated account and isolated database. |
| QA-05 | Job update and deletion | Owners can update/delete their jobs; non-owners cannot; deletion requires confirmation. | No authenticated write was attempted. Ownership filters and confirmation UI were inspected, not exercised through the API. | Not run | Owner/non-owner behavior lacks a live API test. | Add authenticated owner and second-user tests against a disposable database. |
| QA-06 | Job title search and category filtering | Search returns matching jobs; valid categories filter; empty searches show a useful state. | Browser search returned “Financial Analyst” and rendered the empty state for a no-match query. Selecting `Remote` showed 3 jobs. Read-only API search with an escaped special character returned 200 with 0 matches. | Pass | None observed in tested paths. | Add automated UI/API cases for every category and case-insensitive partial titles. |
| QA-07 | Pagination | Response includes page metadata and no more than the requested page size; next/previous controls work. | API `GET /pagedJobs?page=1&size=2` returned 200, two jobs, count 17, and 9 total pages. Browser Next moved to page 2 of 4 and Previous returned to page 1. The 50-item server cap was not exercised. | Pass (tested cases) | Last page, out-of-range pages, and the server size cap were not exercised. | Add those boundary cases. |
| QA-08 | Job application | Authenticated application stores verified identity, resume/portfolio link, and application timestamp, then updates count. | Service test passed for application creation, identity and timestamp storage, and count update in a mocked transaction. No authenticated API call or real database transaction was performed. | Pass (unit only) | End-to-end transaction and replica-set support remain unverified. | Run against a disposable MongoDB replica set with a Firebase test token. |
| QA-09 | Application deadline validation | Applications after the deadline are rejected by the server. | Service unit test rejected an expired deadline before inserting or incrementing count. No live API submission was made. | Pass (unit only) | No real-time API/database check. | Include before/on/after-deadline cases in authenticated integration tests. |
| QA-10 | Employer self-application prevention | An owner cannot apply to their own job. | Service unit test rejected matching verified UID/email and made no insert/count update. No live API submission was made. | Pass (unit only) | Real identity/ownership integration remains unverified. | Test owner and different-user tokens against isolated data. |
| QA-11 | Duplicate application prevention | Repeated and concurrent applications do not create duplicates or inflate the count. | Unit tests passed for pre-existing duplicates and duplicate-key conflict handling. The real Mongo unique indexes and concurrent transaction behavior were not exercised. | Pass (unit only) | Real index/transaction race behavior remains unverified. | Verify duplicate and concurrent submissions on replica-set test data. |
| QA-12 | Applicant-count updates | Count increments once only when an application succeeds. | Mocked transaction test passed for increment-on-success; rejection tests asserted no update. No live Mongo count was read before/after. | Pass (unit only) | No real database count verification. | Check count before/after successful, duplicate, deadline, and rollback cases in integration tests. |
| QA-13 | Applied Jobs filtering | A user sees only their own applications and can filter by category. | Private route/API rejection was verified for anonymous access. Authenticated list ownership and category filtering were not exercised in a browser. | Not run | Private-page filtering has no authenticated UI test evidence. | Test two users, empty results, each category, and category with no matches. |
| QA-14 | Application-summary PDF | PDF downloads with the correct application summary. | The `jsPDF` code is present and the production bundle built, but the download flow was not run because it requires authenticated application data. | Not run | PDF content and browser download were not verified. | Test an authenticated user with 0, 1, and multiple applications and inspect the generated PDF. |
| QA-15 | Theme toggle | Theme changes and persists after reload. | Browser check switched to dark theme; `data-theme` remained `dark` after reload. | Pass | None in the tested flow. | Keep this browser regression check. |
| QA-16 | Dynamic page titles | Route-specific title updates as pages change. | Browser observed `JobPortal | Login`, `JobPortal | Register`, and `JobPortal | All Jobs`; related stale branding was corrected in the touched title strings. Private profile/job-detail titles were not visited. | Pass (public routes tested) | Not every route title was exercised. | Include all route titles in a browser smoke test. |
| QA-17 | Custom 404 page | Unknown URLs render a helpful 404 without exposing internal errors. | Unknown route rendered “Page Not Found” and a user-friendly message. An earlier check exposed React Router's raw route error; the page was corrected and rechecked. | Pass | Resolved during QA; `NotFound` now avoids rendering internal error details. | Retain a not-found regression test. |
| QA-18 | Responsive layouts | Main pages fit common mobile widths without horizontal overflow. | At a 360 CSS-pixel viewport, `/allJobs` had a 360-pixel document/body width and no horizontal overflow. Other pages and tablet widths were not checked. | Partial | Evidence covers one route/width only. | Test 320/375/768/1024/desktop across login, details, forms, and applied jobs. |
| QA-19 | Backend API security | Missing/invalid credentials are rejected; malformed IDs fail safely; authorization does not trust client IDs. | Missing bearer token returned 401 on protected routes. Middleware unit tests passed for verified identity and ignored client identity. `/job/not-an-object-id` initially crashed Node; after a guard it returns 400 and `/health` remains 200. A valid-token cross-owner API test was not run. | Pass (tested cases; ownership E2E unverified) | Malformed-ID crash was fixed. Role-specific server authorization is still not wired to job/application routes. | Keep ID guards; add role/ownership integration tests and enforce the approved role matrix server-side. |
| QA-20 | Environment-variable configuration | Local/preview/production use explicit, correctly scoped values without exposing secrets. | Checked variable presence without printing values. Client Firebase config keys exist, but `VITE_API_URL` is absent and the code falls back to a hosted API. Backend Firebase service-account/ADC variables are absent from local `.env`; deployment configuration was not inspected. | Partial | Implicit production API fallback and unverified Admin credentials make environment behavior uncertain. | Set `VITE_API_URL` explicitly per environment; configure Firebase Admin through deployment secrets or workload identity; validate required config at startup. |

## Automated checks

- Backend: `npm test` — **19/19 passed**.
- Frontend production build: `npm run build` — **passed**. Warnings remain for outdated Browserslist data, `eval` in `lottie-web`, and a JavaScript chunk over 500 kB.
- Frontend lint: `npm run lint` — **failed**, 37 errors and 0 warnings across the client. Findings include unused imports, missing React prop validation, unescaped text, and a Tailwind config `require` rule. The initial QA run reported 39; unrelated lint findings were not broadly refactored. No package was installed or updated.
- API smoke: `/health` 200; anonymous `/jobs/mine` and `/appliedJobs` 401; malformed job ID 400; valid-but-absent job ID 404; health remained 200 afterward; read-only pagination/search/category queries returned expected response shape.
- Browser smoke: public route titles, search/no-results, anonymous private-route redirect, theme persistence, 404 content, and one mobile viewport checked.

## Confirmed fixes made during QA

1. Guarded `GET /job/:id` with ObjectId validation and a 404 for absent jobs; this prevents malformed IDs from terminating the Express process.
2. Made job payload validation reject `null`, arrays, and non-object input with HTTP 400 through the existing route validation path.
3. Loaded dotenv before reading `PORT`, so `.env` values are honored.
4. Persisted employer name/email from verified Firebase claims rather than trusting client-supplied identity; exposed employer details in job details and applied-job summaries.
5. Replaced stale JobPortal branding in page titles/header/footer and removed hardcoded employer/phone details from job cards.
6. Fixed nested footer anchors and changed the 404 page to show a safe, useful message instead of raw router errors.

## Outstanding QA blockers

- No real registration, password login, Google popup, authenticated CRUD, application, logout, PDF-download, or authenticated page-reload test was run.
- Application service tests use mocked collections/transactions; a real MongoDB transaction needs a replica set or sharded deployment.
- The database currently returns job records with 2024 application deadlines. Those records appear expired and should be reviewed/closed or replaced as appropriate; QA did not edit them.
- Full role authorization and deployment environment configuration still need review.
