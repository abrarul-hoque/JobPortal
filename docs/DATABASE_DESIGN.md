# JobPortal Database Design

> **Target schema, not the current database schema:** This document contains
> proposed canonical `users`/`applications` collections and fields not
> implemented by the current application. The as-built collections and fields
> are documented in [PROJECT_DESIGN.md](./PROJECT_DESIGN.md).

## 1. Database

Database name: `jobPortalDB`

The existing two collections must remain temporarily compatible:

- `jobs`
- `appliedJobs`

Recommended new collection:

- `users`

The application status may add:

- `applications`

For migration safety, `appliedJobs` can remain as an alias or be migrated to `applications`; no collection should be deleted until read and write validation is complete.

## 2. Users Collection

```text
users {
  _id: ObjectId
  uid: string          // Firebase UID
  email: string
  displayName: string
  photoUrl: string
  role: "seeker" | "recruiter" | "admin"
  resumeUrl: string|null
  status: "active" | "disabled"
  createdAt: Date
  updatedAt: Date
}
```

Indexes:

```text
{ uid: 1 } unique
{ email: 1 } unique
{ role: 1 }
```

Notes:

- Email must not be used as the primary authorization identifier.
- Firebase UID is the authoritative identity.
- Role changes must be restricted to an administrator.

## 3. Jobs Collection

Canonical document:

```text
jobs {
  _id: ObjectId
  ownerUid: string
  ownerEmail: string
  title: string
  category: string
  jobType: "On Site" | "Remote" | "Hybrid" | "Part-Time"
  location: {
    city: string
    country: string
  }
  bannerUrl: string
  description: string
  responsibilities: string
  benefits: string
  postingDate: Date
  applicationDeadline: Date
  salary: {
    min: number|null
    max: number|null
    currency: string
    period: "month" | "year"
  }
  applicantCount: number
  status: "draft" | "published" | "closed" | "archived"
  createdAt: Date
  updatedAt: Date
}
```

Current compatibility writes to `appliedJobs` with this legacy-compatible shape:

```text
{
  jobId: string,
  job_title: string,
  appliedUser: verified email,
  seekerUid: verified Firebase UID,
  applicantName: verified Firebase name or email-local-part fallback,
  applicantEmail: verified email,
  resumeLink: validated HTTP(S) resume or portfolio URL,
  appliedAt: Date (application submission timestamp)
}
```

Indexes:

```text
{ status: 1, postingDate: -1 }
{ ownerUid: 1, status: 1, updatedAt: -1 }
{ title: "text", description: "text", category: "text" }
{ category: 1, status: 1, postingDate: -1 }
{ jobType: 1, status: 1, postingDate: -1 }
{ "location.city": 1, status: 1 }
{ applicationDeadline: 1, status: 1 }
```

## 4. Legacy-to-Canonical Job Mapping

| Legacy Field | Canonical Field |
|---|---|
| `job_banner` | `bannerUrl` |
| `job_title` | `title` |
| `job_category` | `category` and/or `jobType` |
| `job_description` | `description` |
| `job_responsibilities` | `responsibilities` |
| `why_work_with_us` | `benefits` |
| `application_deadline` | `applicationDeadline` |
| `posting_date` | `postingDate` |
| `salary_range` | `salary` or compatibility string |
| `applicants_number` | `applicantCount` |
| `userEmail` | `ownerEmail` |
| `userName` | Profile lookup by `ownerUid` |

Migration rules:

- Preserve unknown legacy fields until validation succeeds.
- Convert valid date strings to BSON `Date`.
- Convert numeric strings to numbers.
- Recalculate `applicantCount` from successful applications.
- Log invalid or ownerless documents instead of silently deleting them.
- Keep a migration run document or status field for auditability.

## 5. Applications Collection

Canonical document:

```text
applications {
  _id: ObjectId
  jobId: ObjectId
  jobTitle: string
  seekerUid: string
  seekerEmail: string
  resumeUrl: string
  status: "submitted" | "reviewed" | "shortlisted" | "accepted" | "rejected"
  appliedAt: Date
  updatedAt: Date
}
```

Indexes:

```text
{ jobId: 1, seekerUid: 1 } unique
{ jobId: 1, appliedUser: 1 } unique
{ seekerUid: 1, appliedAt: -1 }
{ jobId: 1, status: 1 }
```

The server creates partial unique compound indexes for both Firebase UID and
legacy email identifiers. The partial predicates exclude legacy documents
without those fields while preventing duplicate new submissions.

Compatibility mapping:

| Legacy Field | Canonical Field |
|---|---|
| `jobId` | `jobId` |
| `job_title` | `jobTitle` |
| `appliedUser` | `seekerEmail` |
| `resumeLink` | `resumeUrl` |

## 6. Schema Validation

MongoDB JSON schema validation should enforce:

- `title`: non-empty string, bounded length
- `description`: non-empty string, bounded length
- `ownerUid`: non-empty string
- `postingDate`: BSON date
- `applicationDeadline`: BSON date
- `applicantCount`: integer >= 0
- `status`: allowed enum
- `jobId`: ObjectId
- `seekerUid`: non-empty string
- `resumeUrl`: non-empty string

Application-layer validation must remain because MongoDB validation is not sufficient for identity, deadline and role rules.

## 7. Transaction Requirements

Application submission must use a transaction or an equivalent atomic sequence:

1. Verify job exists and is published.
2. Verify deadline is in the future.
3. Verify seeker is not the owner.
4. Insert application with duplicate index protection.
5. Increment `applicants_number` (legacy field; canonical name is
   `applicantCount`) using a numeric conversion for historical string values.
6. Commit both operations together.

The current implementation uses MongoDB `withTransaction` on the existing
MongoDB client session. The deployment MongoDB must support transactions
(replica set or sharded cluster).

On conflict or failure:

- Return `409` for duplicate.
- Return `403` for owner/deadline/business-rule violation.
- Do not increment the count.
- Do not leave an application without a count update.

## 8. Consistency and Recalculation

The frontend should not increment or edit applicant counts.

Periodically or during migration:

```text
applicantCount = count(applications where jobId = job._id)
```

Repair jobs with mismatched counts in a controlled maintenance script. Do not expose the repair script as a public endpoint.
