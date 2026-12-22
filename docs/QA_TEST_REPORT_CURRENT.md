# JobPortal QA Test Report

**Review date:** 20 December 2026  
**Scope:** Current automated checks plus prior documented representative
browser/API smoke evidence.

## Results at a Glance

| Check | Result | Evidence boundary |
|---|---|---|
| Backend `npm test` | **Pass: 23/23** | Node unit tests; service/database dependencies are mocked for transaction tests. |
| Frontend `npm run build` | **Pass** | Vite build completes; dependency `eval` and >500 kB chunk warnings remain. |
| Frontend `npm run lint` | **Pass** | ESLint exits successfully with no reported errors. |
| Firebase live registration/sign-in | **Not run** | No dedicated test account/provider operation in this review. |
| Authenticated browser end-to-end | **Not run** | No complete live client → Firebase → API → MongoDB workflow. |
| Real MongoDB transactions/concurrency | **Not run** | Requires isolated replica set or sharded deployment. |
| Production deployment | **Not run** | Environment and deployment credentials/configuration not audited. |

## Automated Backend Coverage

The 23 passing tests cover:

- Verified identity requirements and identity-derived application queries.
- Applicant listing authentication, owner checks, and response projection.
- Invalid/oversized resume URLs and invalid job identifiers.
- Missing jobs and invalid deadlines.
- Self-application and expired-deadline rejection.
- Duplicate application rejection and duplicate-index conflict mapping.
- Transactional insert/count behavior under mocked session behavior.
- Session cleanup after unexpected database errors.
- Firebase Bearer-token rejection and verified claim attachment.
- Firebase project mismatch handling and role-middleware rejection.
- Valid job payloads, malformed payloads, category/banner/date validation.

## Client Build and Lint

The production build succeeds. Vite reports:

- `eval` usage in the bundled `lottie-web` dependency.
- A minified JavaScript output chunk exceeding 500 kB.

The lint command succeeds. These static checks do not test runtime Firebase
configuration, API reachability, authenticated UI flows, or visual quality.

## Previously Recorded Smoke Evidence

The repository's earlier QA notes record representative checks for:

- `/health` and protected-route unauthenticated responses.
- Malformed and missing job-ID behavior.
- Read-only listing, search, category, and pagination requests.
- Anonymous redirect to login.
- Theme persistence, route titles, 404 rendering, and one narrow viewport.

Those checks are historical evidence from the prior QA run; they were not
repeated during this documentation refresh. See the archived
`docs/QA_TEST_REPORT.md` for the detailed cases and exact observations.

## Outstanding Tests

1. Register/login/Google popup, logout, and auth persistence using test
   Firebase accounts.
2. Authenticated job create/update/delete with owner and second-user accounts.
3. Application listing isolation for two users.
4. Real transaction rollback, duplicate index, and concurrent apply behavior
   on a disposable MongoDB replica set.
5. PDF content/download with zero, one, and multiple applications.
6. Mobile/tablet visual checks across all important routes.
7. Deployment health, Firebase project match, CORS, and production secret
   configuration.
8. Server-side role enforcement tests once the role matrix is confirmed.

## Release Recommendation

The project is suitable for academic review as a course implementation with
documented evidence and limitations. Do not claim production readiness until
the role policy, live integration tests, deployment configuration, and
credential rotation/review are complete.
