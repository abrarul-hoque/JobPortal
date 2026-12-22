# JobPortal SRS Compliance Report

> **Archived report:** This earlier report was prepared before the supplied
> DOCX requirements were extracted and contains provisional IDs and outdated
> source paths. Do not use it as the current compliance result. Use
> [SRS_COMPLIANCE_REPORT_CURRENT.md](./SRS_COMPLIANCE_REPORT_CURRENT.md) and
> [REQUIREMENT_TRACEABILITY_CURRENT.md](./REQUIREMENT_TRACEABILITY_CURRENT.md).

## Source and identification caveat

The supplied source files are [SRC_JobPortal.pdf](../rerources/SRC_JobPortal.pdf) and [Proporal_JobPortal.pdf](../rerources/Proporal_JobPortal.pdf). Their exact requirement text and original IDs could not be reliably extracted during this review. The earlier [REQUIREMENT_TRACEABILITY.md](./REQUIREMENT_TRACEABILITY.md) was a provisional pre-implementation matrix, not an authoritative transcription of the PDFs.

To avoid inventing official IDs, `CC-C01` and similar identifiers below are **report-local IDs** mapped to requirements explicitly stated in the conversation. They are not represented as the official SRS numbering. Exact clause-by-clause compliance should be finalized after a searchable copy or verified text of both PDFs is available.

“Fully implemented” below means the requested behavior is represented in the implementation and has direct evidence at the stated level. It does not imply that all production integrations have been exercised. The evidence limits are detailed in [QA_TEST_REPORT.md](./QA_TEST_REPORT.md).

## Compliance summary

| Report ID | Requirement area | Status | Implementation and evidence | Remaining gap |
|---|---|---|---|---|
| CC-C01 | Public job browsing, title search, category filter, pagination, loading/empty states | **Fully implemented** | Browser search/no-match states passed; API returned the documented page shape and category-filtered results. | Only representative page/category cases were run; add broader automated coverage. |
| CC-C02 | Theme toggle persistence | **Fully implemented** | Browser verified dark theme remains selected after reload. | None identified for the tested flow. |
| CC-C03 | Dynamic page titles and 404 | **Fully implemented** | Login, registration, and All Jobs titles varied by route; unknown URL rendered a safe 404 after correction. | Private and detail route titles were not browser-tested. |
| CC-C04 | Email/password and Google Firebase authentication | **Partially implemented / runtime unverified** | Firebase registration, password login, Google popup, and `onAuthStateChanged` persistence are implemented. The pages rendered. | No Firebase account/provider operation was submitted; password/login failure behavior and authenticated reload remain untested. |
| CC-C05 | Firebase Admin token verification and protected API routes | **Partially implemented / runtime unverified** | Middleware derives UID/email/role from verified claims; missing-token checks returned 401; unit tests cover valid and invalid middleware behavior. | No valid Firebase ID token was tested end-to-end; Admin credentials/identity in deployment remain unverified. |
| CC-C06 | Protected frontend routes and role-aware navigation | **Partially implemented** | Anonymous access redirected to Login; navigation branches on client role claims. | Authenticated roles were not browser-tested. Client defaults to `member` while server defaults to `seeker`; align defaults and document a role matrix. |
| CC-C07 | Job create/update/delete with validation and ownership | **Partially implemented / runtime unverified** | Forms and API handlers exist; API derives owner UID/email from verified claims and update/delete queries enforce ownership. Job payload validation is unit-tested. | No authenticated CRUD flow or cross-user ownership request was executed. No distinct employer-only server role guard is applied. |
| CC-C08 | Job fields, including read-only employer identity, applicant count, posting/deadline | **Partially implemented** | Form fields are present; API now persists employer name/email from verified token claims and initializes applicant count. Validation tests cover category, URL, and date ordering. | The create/read/update round trip was not run; legacy job records may lack owner-name data. |
| CC-C09 | Authenticated applications, resume link, own-job/deadline/duplicate validation | **Partially implemented / unit verified** | Service tests pass for verified identity, resume URL validation, self-application denial, expired deadlines, duplicates, and error mapping. | No authenticated API/browser run was performed. |
| CC-C10 | MongoDB persistence and applicant-count consistency | **Partially implemented / mocked transaction verified** | Service inserts the application and increments the count in one transaction; unique partial indexes and duplicate-conflict handling are implemented. | No real Mongo transaction, index conflict, or rollback was tested. Deployment must support transactions (replica set/sharded cluster). |
| CC-C11 | Private Applied Jobs listing and category filter | **Partially implemented / runtime unverified** | Protected endpoint queries by verified UID/email; UI applies category filtering. | No authenticated listing/filter test; verify two-user isolation with test data. |
| CC-C12 | Application summary PDF | **Partially implemented / runtime unverified** | `jsPDF` generation code is present and production build succeeds. | No authenticated download or PDF-content test was performed. |
| CC-C13 | Environment-variable and deployment safety | **Partially implemented / deployment unverified** | `.env.example` documents client/server configuration; secret values were not printed during QA. | Local `VITE_API_URL` is unset and falls back to a hosted API. Local Firebase Admin credentials are absent; production settings were not audited. Require explicit environment values and verify deployment secrets/identity. |
| CC-C14 | Server-side role authorization | **Missing if the SRS requires recruiter/seeker separation** | A role middleware helper exists, but job posting and application handlers do not apply role restrictions; any authenticated account can reach those operations if other validation passes. | Confirm the official role matrix, then apply server-side allow-lists and add role tests. Do not rely on navigation visibility as authorization. |
| CC-C15 | End-to-end verification for auth, CRUD, applications, PDF, and deployment | **Missing evidence** | Backend unit tests and selected browser/API smoke tests exist. | No automated browser E2E suite, test Firebase project/account, or isolated replica-set integration run was available. Do not mark the application module complete until these pass. |

## Items requiring authoritative SRS confirmation

These are not treated as missing requirements because the exact source clauses could not be verified:

- Whether recruiter/seeker/admin roles and role-specific job permissions are mandatory.
- Whether a job detail page must be public or private.
- Any required profile, password-reset, email-verification, application-status, or moderation workflows beyond the conversation requirements.
- Official requirement IDs, acceptance criteria, deployment targets, and non-functional thresholds.

## Highest-priority follow-up

1. Configure a dedicated Firebase test project and test accounts; test registration, login, Google sign-in, reload persistence, role claims, and logout.
2. Use a disposable MongoDB replica set and exercise job CRUD, ownership denial, successful application, deadline rejection, self-application rejection, duplicate/concurrent submission, count rollback, private applied-job filtering, and PDF download.
3. Confirm the role model from the official SRS and enforce it on the server. Align client and server role defaults.
4. Set `VITE_API_URL` and Firebase Admin identity explicitly for each deployment; avoid relying on a hosted-API fallback in local/preview builds.
5. Review the existing 2024-deadline job records without changing production data during QA.
6. Provide searchable or verified text for the official PDFs and reconcile these report-local IDs against the actual SRS IDs.
