# JobPortal Test Plan

**Basis:** CSE 414 SRS, functional requirement identifiers FR-1.1 through
FR-6.2, and non-functional requirements NFR-1 through NFR-5.

## 1. Purpose

This plan describes acceptance-oriented testing for authentication, job
management, applications, navigation, responsive behavior, and security. It
separates automated unit evidence from manual or integration scenarios that
still require a configured test environment.

## 2. Test Levels

1. **Unit:** Isolated server validation, Firebase middleware, and application
   service rules.
2. **Build/lint:** Client production compilation and ESLint.
3. **API integration:** Authenticated HTTP calls against a disposable MongoDB
   replica set and Firebase test project.
4. **Browser acceptance:** Desktop/mobile flows with test accounts.
5. **Deployment smoke:** Health, CORS, Firebase Admin identity, MongoDB
   connectivity, and production environment settings.

## 3. Environment and Safety

- Use a dedicated Firebase project and non-production test accounts.
- Use an isolated MongoDB database on a replica set for transaction tests.
- Never run destructive CRUD or application tests against production data.
- Do not print or commit environment values, ID tokens, or service-account
  credentials.
- Record browser and deployment checks separately from unit-test results.

## 4. Automated Baseline

| Check | Command | Result recorded 20 Dec 2026 |
|---|---|---|
| Server unit tests | `cd JobPortal-server; npm test` | Pass: 23 tests |
| Client production build | `cd JobPortal-client; npm run build` | Pass; large JavaScript chunk and dependency `eval` warnings |
| Client lint | `cd JobPortal-client; npm run lint` | Pass |

These checks do not prove authenticated end-to-end behavior.

## 5. Acceptance Test Cases

| ID | SRS mapping | Test | Expected result | Current evidence |
|---|---|---|---|---|
| T-01 | FR-1.1, FR-1.4 | Register with valid details, duplicate email, and invalid password | Account created once; invalid attempts show useful feedback | UI exists; live Firebase operations not run |
| T-02 | FR-1.2, FR-1.4 | Sign in with valid and invalid email/password | Valid sign-in succeeds; invalid sign-in gives feedback | UI exists; live Firebase operations not run |
| T-03 | FR-1.3 | Google sign-in success, cancel, and provider error | Auth state changes on success; error/cancel handled | UI exists; live provider flow not run |
| T-04 | FR-2.1, FR-2.2 | Compare guest and signed-in navigation; access private route as guest | Links follow auth state; guest is redirected to login | Existing QA browser smoke recorded guest redirect; authenticated role cases not verified |
| T-05 | FR-2.3, FR-6.2 | Check footer on normal routes and 404 without shared shell | Footer appears as specified; 404 provides Home action | Existing QA browser smoke recorded a safe 404 |
| T-06 | FR-3.1–FR-3.4 | Inspect home banner, categories, and supporting sections | Required sections and category routes render | Component inspection; no full visual acceptance matrix |
| T-07 | FR-4.1–FR-4.3 | Search, category filter, page-size change, previous/next | Results and page controls match the selected criteria | Existing QA browser/API smoke recorded representative cases |
| T-08 | FR-4.4 | Create job with valid data; submit invalid dates/category/URL | Valid listing stored; invalid requests return 400 | Validation unit tests pass; live authenticated write not run |
| T-09 | FR-4.5, FR-4.6 | Owner updates/deletes; non-owner attempts both; confirm/cancel deletion | Owner action succeeds; non-owner denied; cancel preserves listing | Ownership code inspected; live two-user test not run |
| T-10 | FR-5.1, FR-5.2 | Load details as authenticated/guest and return after sign-in | Details render; guest returns to requested route after login | Existing QA says details route private; full return flow not verified |
| T-11 | FR-5.3, FR-5.4 | Open application dialog and submit valid/invalid resume link | Read-only user identity shown; only valid HTTP(S) links accepted | URL and service unit tests pass; browser authenticated test not run |
| T-12 | FR-5.5 | Successful application increments applicant count exactly once | Application and count commit atomically | Mocked transaction test passes; real Mongo transaction not run |
| T-13 | FR-5.6 | Apply to own listing; apply before, on, and after deadline | Own-job/expired applications denied; boundary behavior documented | Own-job and expired-deadline unit tests pass; live boundary test pending |
| T-14 | FR-5.7, FR-5.8 | User A and B view applications and filter by category | Each user sees only their own applications; category filter is correct | Owner query unit test passes; authenticated UI/data-isolation test pending |
| T-15 | FR-5.5 | Submit same application twice and concurrently | One application and one count increment; duplicate gets conflict response | Mocked duplicate/index tests pass; real concurrency test pending |
| T-16 | FR-5.7 | Download PDF with zero, one, and multiple filtered applications | PDF is readable and contains only the user's filtered data | Code exists; authenticated download/content test not run |
| T-17 | NFR-1 | Observe loading, empty, and failure states | User gets clear state feedback without a broken page | Representative browser smoke recorded; broader route matrix pending |
| T-18 | NFR-2 | Omit/alter Bearer token; spoof request identity; test cross-owner route | Invalid token rejected; server ignores client-supplied identity | Middleware tests pass; missing token smoke recorded; valid-token cross-owner integration pending |
| T-19 | NFR-4 | Test 320, 360, 768, 1024, and desktop widths | No horizontal overflow; controls remain usable | Existing QA recorded one 360px route only |
| T-20 | NFR-5 | Review project docs and run tests/build/lint | Requirements, design, and evidence are traceable | Documents prepared; automated baseline passes |

## 6. Exit Criteria

- All automated checks pass.
- High-priority authentication, ownership, deadline, and duplicate tests pass
  in an isolated integration environment.
- No production credentials are included in source or report artifacts.
- Any untested or failed cases remain clearly reported; they are not described
  as passed.

## 7. Detailed Results

See `docs/QA_TEST_REPORT_CURRENT.md` for results and evidence boundaries.
