# JobPortal API Reference (Implemented Routes)

This reference lists routes implemented in `JobPortal-server/index.js`. It
does not describe proposed routes that are not present in the application.
Unless noted, JSON requests use `Content-Type: application/json`.

## Authentication

Protected routes require:

```http
Authorization: Bearer <Firebase ID token>
```

The API verifies the token with Firebase Admin and derives UID, email, name,
role claim, and email-verification state from the verified claims. Client
request fields are not an authorization source. Job routes check ownership,
but do not consistently enforce separate seeker/recruiter role allow-lists.

## Routes

| Method and path | Access | Behavior |
|---|---|---|
| `GET /` | Public | Returns a server-running message. |
| `GET /health` | Public | Returns `{ "status": "ok" }`. |
| `POST /jwt` | Public | Disabled legacy endpoint; returns HTTP 410. |
| `POST /logout` | Public | Clears the legacy `token` cookie. Firebase client sign-out is handled by the client. |
| `GET /jobs` | Public | Returns the jobs collection as an array. |
| `GET /job/:id` | Public | Returns one job; invalid ObjectId returns 400 and missing job returns 404. |
| `GET /pagedJobs` | Public | Returns filtered/paginated jobs; query parameters below. |
| `GET /jobCount` | Public | Returns count matching the same optional title/category filters. |
| `POST /jobs` | Firebase token | Validates and creates a listing; owner UID/email/name and initial count are set by the server. |
| `GET /jobs/mine` | Firebase token | Returns jobs matching the verified owner UID or legacy owner email. |
| `PUT /job/:id` | Firebase token + owner | Validates and updates an owned listing. |
| `DELETE /job/:id` | Firebase token + owner | Deletes an owned listing. |
| `GET /job/:id/applicants` | Firebase token + owner | Returns the listing and its applicant name, email, resume URL, and application time. |
| `POST /applyJob` | Firebase token | Validates and records a job application and updates the applicant count in a transaction. |
| `GET /appliedJobs` | Firebase token | Returns applications for the verified Firebase UID or email with a compact job snapshot. |

## Pagination and Search

`GET /pagedJobs` supports:

| Parameter | Default / constraints | Meaning |
|---|---|---|
| `page` | 1 or greater | One-based page number. |
| `size` | Default 5; minimum 1; maximum 50 | Page size. |
| `search` | Optional string | Case-insensitive literal substring search against `job_title`; regex metacharacters are escaped. |
| `category` | Optional exact category | One of `On Site`, `Remote`, `Hybrid`, or `Part-Time`. |

Response shape:

```json
{
  "jobs": [],
  "count": 0,
  "page": 1,
  "size": 5,
  "totalPages": 0
}
```

The current All Jobs page calls `GET /jobs` and applies search, category
filtering, and page slicing in the browser; it does not use `/pagedJobs`.

## Create Job

`POST /jobs` accepts the current legacy-compatible fields:

```json
{
  "job_banner": "https://example.com/banner.jpg",
  "job_title": "Frontend Developer",
  "job_category": "Remote",
  "salary_range": "50000-80000 BDT / Month",
  "job_description": "Role description...",
  "job_responsibilities": "Responsibilities...",
  "why_work_with_us": "Benefits...",
  "posting_date": "2026-12-01",
  "application_deadline": "2027-01-01"
}
```

The server validates supported date formats and category, then sets `ownerUid`,
`ownerEmail`, `ownerName`, and `applicants_number: 0`. Client-supplied owner or
applicant-count fields are discarded.

## Apply for a Job

`POST /applyJob` accepts:

```json
{
  "jobId": "MongoDB ObjectId as a string",
  "resumeLink": "https://example.com/resume"
}
```

The API validates the authenticated identity, job ID, HTTP(S) URL, job
existence, owner restriction, deadline, and duplicate state. It writes the
application and increments `applicants_number` in one MongoDB transaction.
Duplicate applications return HTTP 409. Transactions require a replica set or
sharded cluster.

## Error Behavior

Implemented validation and authorization errors use JSON with a `message`
field. Common responses include 400 (invalid input), 401 (missing/invalid
token), 403 (owner/business restriction), 404 (missing job), 409 (duplicate
application), and 422 (expired application deadline). Unexpected server
errors return a generic 500 response.

## Configuration

Backend configuration is described in `JobPortal-server/.env.example`:

- `DB_URI`, or `DB_USER` and `DB_PASS`
- `FIREBASE_SERVICE_ACCOUNT_JSON` or application default credentials
- Optional `FIREBASE_PROJECT_ID`
- `PORT` and `NODE_ENV`

The client uses `VITE_API_URL` and Firebase web-app environment values.
Never expose Firebase Admin private credentials or MongoDB credentials to the
client or commit them to Git.
