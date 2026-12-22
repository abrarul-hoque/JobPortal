# JobPortal Follow-up Work

This list reflects gaps remaining after the current implementation review;
it replaces the original phase plan for prioritization.

## Priority 1 - Authorization and credentials

- Decide the permitted actions for seeker, recruiter, and admin roles.
- Apply server-side role checks consistently to job creation and applications.
- Align the client default role and server default role.
- Rotate any service-account key that was exposed or used outside a protected
  local environment; use managed secrets/workload identity for deployment.
- Confirm production CORS origins, Firebase project ID, API URL, and database
  access settings.

## Priority 2 - Integration evidence

- Create a dedicated Firebase test project and test accounts.
- Use a disposable MongoDB replica set for authenticated CRUD and application
  transaction tests.
- Add browser end-to-end coverage for sign-in, redirects, ownership, filtering,
  application flows, and PDF export.
- Verify role-denial and cross-user data-isolation cases.

## Priority 3 - Data and performance

- Review legacy job records, date formats, owner fields, and expired
  deadlines before migration or archival.
- Consider server-side search/pagination instead of fetching all jobs to the
  browser.
- Benchmark listing queries and index needs with a representative dataset.
- Review the large frontend bundle and dependency `eval` warning.

## Completion Gates

Before a production deployment, require documented role authorization,
integration tests against non-production services, deployment configuration
verification, credential rotation where necessary, and a rollback plan.
