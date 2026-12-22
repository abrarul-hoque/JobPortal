# JobPortal API Documentation

> **Target API design, not an implemented contract:** This document includes
> proposed routes and payloads that do not all exist in the current server.
> For the live route list, use [API_REFERENCE.md](./API_REFERENCE.md). Do not
> describe the unimplemented endpoints below as shipped features.

## 1. Base URLs

The frontend must obtain the backend URL from `VITE_API_URL`.

Local:

```text
http://localhost:5000
```

Production:

```text
https://<approved-JobPortal-api-domain>
```

## 2. Authentication

Protected endpoints require:

```text
Authorization: Bearer <Firebase ID token>
```

The server must verify the token using Firebase Admin SDK and derive:

- Firebase UID
- Email
- MongoDB role

The server must not trust an email or role supplied in the request body.

## Protected Backend Routes

The following existing routes now require a valid Firebase ID token:

- `POST /jobs`
- `GET /jobs/mine`
- `PUT /job/:id`
- `DELETE /job/:id`
- `GET /appliedJobs`
- `GET /job/:id/applicants`
- `POST /applyJob`

Job modification and applicant-list routes verify ownership by the verified Firebase UID and legacy owner email. The server does not accept `ownerUid`, `ownerEmail`, `userEmail`, or an applicant identity from the request body as authorization input.

## Environment Configuration

Frontend variables:

- `VITE_API_URL`
- `VITE_APIKEY`
- `VITE_AUTHDOMAIN`
- `VITE_PROJECTID`
- `VITE_STORAGEBUCKET`
- `VITE_MESSAGINGSENDERID`
- `VITE_APPID`

Backend variables:

- `DB_URI` or `DB_USER` and `DB_PASS`
- `FIREBASE_SERVICE_ACCOUNT_JSON` or `GOOGLE_APPLICATION_CREDENTIALS`
- `FIREBASE_PROJECT_ID` (must match the frontend `VITE_PROJECTID` and service account project)
- `PORT`
- `NODE_ENV`

Do not commit `.env` or service-account files. Rotate credentials that have previously existed in source, screenshots or shared environment files.

## 3. Legacy Compatibility

These endpoints exist today and may be retained during migration:

```text
POST /jwt
POST /logout
GET /jobs
GET /job/:id
POST /jobs
PUT /job/:id
DELETE /job/:id
GET /pagedJobs
GET /jobCount
GET /appliedJobs
POST /applyJob
```

Recommended removal sequence:

1. Add canonical routes.
2. Update frontend and test all flows.
3. Mark legacy routes deprecated.
4. Log legacy route usage.
5. Remove legacy routes after compatibility window.

## 4. Authentication Endpoints

### `POST /auth/session`

Purpose: create or synchronize the server-side user profile after Firebase authentication.

Auth: Firebase ID token

Request:

```json
{
  "displayName": "User Name",
  "photoUrl": "https://..."
}
```

Response:

```json
{
  "uid": "firebase-uid",
  "email": "user@example.com",
  "displayName": "User Name",
  "role": "seeker"
}
```

### `POST /auth/logout`

Purpose: clear or revoke the optional server session mechanism.

Auth: Optional.

No client-supplied email is accepted.

## 5. User Endpoints

### `GET /users/me`

Purpose: return the authenticated user profile.

Auth: Required.

### `PATCH /users/me`

Purpose: update display name, photo and optional resume URL.

Auth: Required.

Forbidden fields:

- `uid`
- `email`
- `role`
- `status`

### `PATCH /users/:uid/role`

Purpose: change a user role.

Auth: Admin.

## 6. Job Endpoints

### `GET /jobs`

Purpose: public paginated job search.

Auth: Optional.

Query parameters:

```text
q
category
jobType
location
status
page
limit
sort
```

Example:

```text
GET /jobs?q=developer&category=Engineering&jobType=Remote&page=1&limit=10&sort=-postingDate
```

Response:

```json
{
  "items": [],
  "page": 1,
  "limit": 10,
  "total": 0,
  "totalPages": 0
}
```

### `GET /jobs/:id`

Purpose: retrieve one job.

Auth: Optional unless private jobs are approved.

### `GET /pagedJobs`

Purpose: return search-aware pagination for the All Jobs screen.

Query parameters:

```text
page=1
size=5
search=<job title>
category=On Site|Remote|Hybrid|Part-Time
```

Response:

```json
{
  "jobs": [],
  "count": 0,
  "page": 1,
  "size": 5,
  "totalPages": 0
}
```

### `POST /jobs`

Purpose: create a job.

Auth: Recruiter.

Request:

```json
{
  "title": "Frontend Developer",
  "category": "Engineering",
  "jobType": "Remote",
  "location": {
    "city": "Dhaka",
    "country": "Bangladesh"
  },
  "bannerUrl": "https://...",
  "description": "...",
  "responsibilities": "...",
  "benefits": "...",
  "postingDate": "2026-11-21",
  "applicationDeadline": "2026-12-21",
  "salary": {
    "min": 50000,
    "max": 80000,
    "currency": "BDT",
    "period": "month"
  }
}
```

The server derives:

- `ownerUid`
- `ownerEmail`
- `applicantCount`
- `status`
- `createdAt`
- `updatedAt`

### `PATCH /jobs/:id`

Purpose: update owned job.

Auth: Owner recruiter or admin.

Server forbids client updates to:

- `ownerUid`
- `ownerEmail`
- `applicantCount`
- `createdAt`

### `DELETE /jobs/:id`

Purpose: archive or delete a job.

Auth: Owner recruiter or admin.

Recommended behavior:

- Soft-delete by setting `status = archived`.
- Hard delete only after approved archival policy.

### `GET /jobs/mine`

Purpose: retrieve jobs owned by the authenticated recruiter.

Auth: Recruiter.

## 7. Application Endpoints

### `POST /applyJob`

Purpose: apply for a job.

Auth: Seeker.

Request:

```json
{
  "jobId": "ObjectId",
  "resumeLink": "https://..."
}
```

`resumeLink` may point to a resume or portfolio. The server validates the URL
and stores it with the application.

The server stores:

- `jobId`
- `job_title`
- `job_category`
- `salary_range`
- `seekerUid`
- `appliedUser`
- `applicantName`
- `applicantEmail`
- `resumeLink`
- `appliedAt`

Business validation:

- Job exists.
- Deadline has not passed.
- Applicant is not the owner.
- No duplicate application.
- Resume or portfolio URL is a valid HTTP(S) link.
- Application insert and applicant-count update run in one MongoDB transaction.

`appliedAt` is set by the server when the application is inserted and is
returned as an ISO timestamp by the applied-jobs endpoint.

### `GET /appliedJobs`

Purpose: return authenticated seeker applications.

Auth: Seeker.

The endpoint returns only applications matching the verified Firebase UID or
email, with a compact job snapshot.

Response item:

```json
{
  "_id": "application-id",
  "jobId": "job-id",
  "applicantName": "Verified Applicant Name",
  "applicantEmail": "applicant@example.com",
  "resumeLink": "https://example.com/resume.pdf",
  "appliedAt": "2026-11-21T12:00:00.000Z",
  "job": {
    "_id": "job-id",
    "job_title": "Frontend Developer",
    "job_category": "Remote",
    "salary_range": "50000-80000 BDT"
  }
}
```

The Applied Jobs frontend filters these server-owned results by job category
and generates a downloadable PDF summary locally. No unauthenticated PDF or
application export endpoint is exposed.

### `GET /job/:id/applicants`

Purpose: list applicant details for a job owned by the authenticated user.

Auth: valid Firebase ID token; the server verifies job ownership.

Returns the job title and each applicant's name, email, resume/portfolio link,
and application timestamp. Other application identity fields are not exposed.

### `PATCH /applications/:id/status`

Purpose: change application status.

Auth: Job owner recruiter or admin.

## 8. Error Format

Recommended standard:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable description",
    "fields": {}
  }
}
```

## 9. HTTP Statuses

| Status | Use |
|---|---|
| `200` | Successful read/update |
| `201` | Job/application created |
| `400` | Invalid request or fields |
| `401` | Missing or invalid Firebase token |
| `403` | Authenticated but forbidden |
| `404` | Resource not found |
| `409` | Duplicate application or state conflict |
| `422` | Deadline/ownership/business-rule violation |
| `429` | Rate limit |
| `500` | Unexpected server error |
| `503` | Database unavailable |

## 10. Required Middleware

- Firebase token verification
- MongoDB user lookup
- Role authorization
- Job-owner authorization
- ObjectId validation
- Request body validation
- Centralized error handler
- Security headers
- Rate limiting
- CORS allowlist

## 11. API Testing Matrix

Every endpoint requires:

- Valid request
- Missing authentication
- Invalid authentication
- Wrong role
- Wrong ownership
- Invalid ObjectId
- Missing fields
- Invalid field types
- Missing resource
- Database failure
- Authorization bypass attempt
- Application deadline boundary
- Duplicate application race
- Transaction rollback when applicant-count update fails
