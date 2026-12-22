# JobPortal Implementation Roadmap

> **Original implementation plan:** This phased plan predates the current
> code and includes tasks already completed. For remaining verified work, see
> [NEXT_STEPS.md](./NEXT_STEPS.md); for current architecture and evidence see
> [PROJECT_DESIGN.md](./PROJECT_DESIGN.md) and
> [QA_TEST_REPORT_CURRENT.md](./QA_TEST_REPORT_CURRENT.md).

## 0. Rules

- Do not remove working routes until replacements are tested.
- Do not change the overall React/Express/MongoDB architecture unless required by a later approved technical decision.
- Make each phase independently reviewable and reversible.
- Complete authorization and database safety before non-security feature work.
- Preserve legacy API behavior where practical until frontend migration is complete.
- Rotate exposed database and JWT credentials before production deployment.
- Update environment templates and deployment variables in every phase that changes configuration.

## Phase 1 – Baseline Stabilization and Testability

**Goal:** Establish a verifiable baseline without changing feature behavior.

### Tasks

1. Record current frontend build and lint baseline.
2. Add a backend health endpoint.
3. Add environment validation for required variables.
4. Create separate development, preview and production environment templates.
5. Replace API URLs in components with one configurable API base.
6. Fix the frontend package lint configuration or documented lint debt.
7. Remove unused imports without changing behavior.
8. Add minimal frontend and backend test setup.

### Existing files to modify

- `JobPortal-client/src/main.jsx`
- `JobPortal-client/src/components/AuthProvider/AuthProvider.jsx`
- `JobPortal-client/src/components/pages/**/*.jsx`
- `JobPortal-client/package.json`
- `JobPortal-client/vite.config.js`
- `JobPortal-server/index.js`
- `JobPortal-server/package.json`
- `JobPortal-server/vercel.json`

### New files

- `JobPortal-client/src/config/api.js`
- `JobPortal-client/src/services/apiClient.js`
- `JobPortal-server/src/config/env.js`
- `JobPortal-server/src/config/db.js`
- `JobPortal-server/src/app.js`
- `JobPortal-server/test/health.test.js`
- `.env.example` files for both applications

### Testing

- Current build must pass or record the exact baseline failures.
- Server startup test.
- Health endpoint test.
- API base URL behavior test.
- Environment-variable missing test.

### Dependencies

None. This phase is foundational.

### Potential breaking changes

- Existing direct API URLs may stop if environment variables are missing.
- CORS behavior will become explicit.

## Phase 2 – Authentication and Authorization

**Goal:** Replace client-trusted identity with Firebase verification and server authorization.

### Tasks

1. Obtain Firebase Admin service credentials from environment variables.
2. Read Firebase ID tokens from `Authorization: Bearer`.
3. Resolve MongoDB user profile and role after verification.
4. Implement `authenticate` middleware.
5. Implement `authorizeRoles` middleware.
6. Implement resource ownership middleware.
7. Replace `/jwt` custom email signing or keep only a compatibility endpoint with migration flags.
8. Remove custom JWT secret from runtime where Firebase verification is complete.
9. Protect all private frontend routes.
10. Protect all private APIs.

### Existing files to modify

- `JobPortal-client/src/components/AuthProvider/AuthProvider.jsx`
- `JobPortal-client/src/components/PrivateRoute/PrivateRoute.jsx`
- `JobPortal-client/src/main.jsx`
- `JobPortal-server/index.js`

### New files

- `JobPortal-server/src/config/firebaseAdmin.js`
- `JobPortal-server/src/middleware/authenticate.js`
- `JobPortal-server/src/middleware/authorize.js`
- `JobPortal-server/src/middleware/requireJobOwner.js`
- `JobPortal-server/src/routes/authRoutes.js`
- `JobPortal-server/src/routes/userRoutes.js`
- `JobPortal-server/src/services/userService.js`
- `JobPortal-server/test/auth.test.js`
- `JobPortal-server/test/authorization.test.js`

### Database changes

- Add `users` collection.
- Store stable Firebase UID rather than email as identity.
- Store role and profile fields.
- Add unique UID and email indexes.

### Testing

- Valid Firebase token.
- Expired Firebase token.
- Invalid signature.
- Missing Authorization header.
- Anonymous access.
- Seeker/recruiter/admin role tests.
- Job-owner and non-owner tests.
- Logout and expired-session behavior.

### Dependencies

Depends on Phase 1.

### Potential breaking changes

- Existing clients using `/jwt` or email cookie identity will stop working.
- `/appliedJobs` must send a Firebase ID token or use the same approved session mechanism.
- Firebase Admin credentials are required for backend startup.

## Phase 3 – Database and API Module Separation

**Goal:** Extract routes and introduce validated, maintainable API modules without changing the React architecture.

### Tasks

1. Split Express setup from route registration.
2. Add MongoDB startup connection and ping.
3. Add schema validation for jobs and applications.
4. Add ObjectId and query validation.
5. Add centralized error handling.
6. Add compatibility wrappers for legacy endpoints.
7. Add request logging without sensitive values.

### Existing files to modify

- `JobPortal-server/index.js`
- `JobPortal-server/package.json`
- `JobPortal-server/vercel.json`

### New files

- `src/routes/jobRoutes.js`
- `src/routes/applicationRoutes.js`
- `src/routes/userRoutes.js`
- `src/controllers/jobController.js`
- `src/controllers/applicationController.js`
- `src/controllers/userController.js`
- `src/services/jobService.js`
- `src/services/applicationService.js`
- `src/validators/jobValidator.js`
- `src/validators/applicationValidator.js`
- `src/middleware/errorHandler.js`
- `src/middleware/validateObjectId.js`

### Testing

- Valid and invalid ObjectIds.
- Missing required fields.
- Oversized fields.
- Invalid category/status/date.
- Database unavailable.
- Legacy route compatibility.

### Dependencies

Depends on Phases 1 and 2.

### Potential breaking changes

- Invalid input that previously succeeded will now receive `400`.
- Legacy field names may require migration or aliases.

## Phase 4 – Job Data Migration and CRUD

**Goal:** Make job creation, update and deletion safe and consistent.

### Tasks

1. Add canonical job fields.
2. Create migration script for existing documents.
3. Preserve legacy fields as compatibility aliases.
4. Convert date strings to BSON dates.
5. Convert applicant counts to numeric values.
6. Add recruiter-only create route.
7. Verify ownership for update/delete.
8. Add job status and published/closed behavior.
9. Add indexes for browse/query operations.

### Existing files to modify

- `JobPortal-client/src/components/pages/AddJob/AddJob.jsx`
- `UpdateJob.jsx`
- `MyJobs.jsx`
- `AllJobs.jsx`
- `JobDetails.jsx`
- `src/components/pages/Home/JobCategory.jsx`
- `src/components/pages/Home/JobCard.jsx`
- `JobPortal-server/index.js`

### New files

- `src/migrations/001_normalize_jobs.js`
- `src/migrations/002_application_integrity.js`
- `src/routes/jobRoutes.js`
- `src/services/jobService.js`
- `src/validators/jobValidator.js`
- `test/jobs.test.js`

### Database changes

- Canonical `jobs` fields:
  - `ownerUid`
  - `ownerEmail`
  - `title`
  - `category`
  - `jobType`
  - `location`
  - `description`
  - `responsibilities`
  - `benefits`
  - `postingDate`
  - `applicationDeadline`
  - `salary`
  - `applicantCount`
  - `status`
  - `createdAt`
  - `updatedAt`

### Testing

- Recruiter can create.
- Seeker cannot create.
- Owner can update/delete.
- Non-owner cannot update/delete.
- Unknown ID.
- Invalid deadline.
- Numeric applicant count.
- Migration on old documents.
- Legacy browser behavior until frontend migration is complete.

### Dependencies

Depends on Phases 2 and 3.

### Potential breaking changes

- `salary_range`, `posting_date`, `application_deadline`, `userEmail` and `applicant(s)_number` field names may change.
- Legacy update payloads require compatibility fields temporarily.
- Job with unknown owner is quarantined or migrated explicitly.

## Phase 5 – Application Integrity

**Goal:** Prevent duplicate and unauthorized applications and ensure applicant counts stay correct.

### Tasks

1. Add canonical applications collection.
2. Add unique job/seeker index.
3. Add server own-job validation.
4. Add server deadline validation.
5. Add resume URL validation.
6. Perform application insert and applicant count increment in a transaction.
7. Add idempotency behavior for retries.
8. Replace all-application browser logic with `/applications/mine`.
9. Add application status if required.

### Existing files to modify

- `JobDetails.jsx`
- `AppliedJobs.jsx`
- `JobPortal-server/index.js`

### New files

- `src/routes/applicationRoutes.js`
- `src/controllers/applicationController.js`
- `src/services/applicationService.js`
- `src/validators/applicationValidator.js`
- `test/applications.test.js`
- `test/applicationSecurity.test.js`

### Testing

- Successful application.
- Duplicate application.
- Concurrent application attempts.
- Own job.
- Deadline before/at/after.
- Invalid resume URL.
- Count rollback on failure.
- Cross-user application listing.
- Missing and deleted job.

### Dependencies

Depends on Phases 2–4.

### Potential breaking changes

- `/applyJob` will require authentication and server-derived applicant identity.
- `/appliedJobs` response shape will change or preserve a compatibility shape.

## Phase 6 – Search, Filtering and Pagination

**Goal:** Move data selection to MongoDB and add stable browse behavior.

### Tasks

1. Implement `GET /jobs` query parameters.
2. Implement title search.
3. Implement category/job type/location filters.
4. Implement page/limit/sort parameters.
5. Return items plus count metadata.
6. Add text and compound indexes.
7. Remove search/filter-only client filtering.
8. Add loading, error and no-result states.

### Existing files to modify

- `AllJobs.jsx`
- `JobCategory.jsx`
- `AppliedJobs.jsx`
- `main.jsx`
- `JobCard.jsx`

### New files

- `src/services/searchService.js`
- `src/components/common/Pagination.jsx`
- `src/components/common/SearchFilters.jsx`
- `src/hooks/useJobs.js`
- `src/services/jobApi.js`

### Testing

- Search partial/case/empty/special characters.
- Category and location combinations.
- Filtered count.
- First/middle/last page.
- Invalid limit/page.
- Stable sort.
- Large result set performance.

### Dependencies

Depends on canonical job fields from Phase 4.

### Potential breaking changes

- `/pagedJobs` and `/jobCount` may be deprecated.
- All Jobs search will no longer operate on the client’s already loaded array.

## Phase 7 – UX, Brand and Role-Aware UI

**Goal:** Finish the professional JobPortal experience while preserving routes.

### Tasks

1. Replace Job Portal/Abrar branding.
2. Standardize title, description and metadata.
3. Add role-aware navigation.
4. Add loading/empty/error/success components.
5. Fix fixed-width cards and mobile overflow.
6. Fix footer markup and stale links.
7. Remove demo and inactive providers.
8. Clean lint errors.
9. Add reusable form components.

### Existing files to modify

- `Header.jsx`
- `Footer.jsx`
- `Login.jsx`
- `Register.jsx`
- `UserProfile.jsx`
- `AddJob.jsx`
- `UpdateJob.jsx`
- `AllJobs.jsx`
- `JobDetails.jsx`
- `AppliedJobs.jsx`
- `MyJobs.jsx`
- `Home.jsx`
- `index.css`
- `tailwind.config.js`
- `index.html`

### New files

- `src/components/common/LoadingState.jsx`
- `src/components/common/EmptyState.jsx`
- `src/components/common/ErrorState.jsx`
- `src/components/common/FormField.jsx`
- `src/services/authApi.js`
- `src/hooks/useAuthRole.js`

### Testing

- Desktop, tablet and mobile.
- Keyboard navigation.
- High/normal contrast.
- Authenticated and anonymous navigation.
- Recruiter-only controls.
- Seeker-only controls.
- Empty, loading and error states.

### Dependencies

Depends on authentication and API migration.

### Potential breaking changes

- Navigation items may disappear based on role.
- Some routes may become public or role-restricted according to approved SRS.

## Phase 8 – Testing, Deployment and Launch

**Goal:** Validate, document and deploy safely.

### Tasks

1. Complete unit, integration and security test suites.
2. Add CI build/lint/test commands.
3. Run migration against a copy of production data.
4. Add deployment smoke tests.
5. Add health and ready endpoints.
6. Configure production CORS and cookies.
7. Rotate credentials.
8. Remove legacy endpoints after compatibility period.
9. Record a rollback procedure.

### Testing Requirements

- Authentication
- Authorization
- CRUD
- Applications
- Search/pagination
- Responsive UI
- MongoDB migration
- Concurrent applications
- Deployment configuration
- Health and readiness

### Dependencies

Depends on all prior phases.

### Potential breaking changes

- Legacy JWT cookies and `/jwt` can be removed only after compatibility validation.
- Legacy API fields can be removed only after frontend migration.

## Task Dependency Map

```text
Baseline Stabilization
        |
        v
Firebase Authentication + Roles
        |
        v
API/Database Module Separation
        |
        +----------------+
        v                v
Job CRUD Migration   Application Integrity
        |                |
        +--------+-------+
                 v
     Search and Pagination
                 |
                 v
       UX/Role-aware UI
                 |
                 v
     Testing and Deployment
```
