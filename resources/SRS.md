# CSE 414 Software Engineering Lab

# Software Requirements Specification

## JobPortal - A Modern Job Portal

**Version:** 1.1  
**Prepared by:** Mohammad AbrarulHoqueJubair (230312024), NafisulHoqueWasif (230312017)  
**Institution / Department:** ______________________________________  
**Submitted to:** _________________________________________________  
**Date:** _________________________________________________________

## Revision note

This revision preserves the functional-requirement identifiers in the supplied
SRS and clarifies the security model to match the current Firebase ID-token
implementation. This is the requirements baseline; implementation and
verification status are recorded separately in
`docs/SRS_COMPLIANCE_REPORT_CURRENT.md` and `docs/QA_TEST_REPORT_CURRENT.md`.

## 1. Introduction

### 1.1 Purpose

This SRS defines the functional and non-functional requirements for JobPortal.
It is a shared reference for implementation, design, testing, and course
evaluation.

### 1.2 Scope

JobPortal is a responsive single-page web application for browsing job
opportunities, maintaining job listings, and submitting and reviewing job
applications. Firebase provides user authentication. An Express API verifies
Firebase ID tokens and uses MongoDB for job and application persistence.

### 1.3 Definitions

| Term | Definition |
|---|---|
| API | Application Programming Interface |
| CRUD | Create, Read, Update, Delete |
| Firebase ID token | Signed JWT issued after Firebase Authentication; the API verifies it with Firebase Admin |
| Guest | User who is not signed in |
| Job poster | Authenticated account that creates a job listing |
| Seeker/applicant | Authenticated account that applies to a listing |
| SPA | Single Page Application |
| SRS | Software Requirements Specification |
| UI/UX | User Interface / User Experience |

## 2. Overall Description

### 2.1 Product perspective

The system has a React browser client, an Express REST API, Firebase
Authentication, Firebase Admin token verification, and MongoDB. Application
summary PDFs are generated in the browser. The current database uses `jobs`
and `appliedJobs` collections with legacy-compatible field names.

### 2.2 User classes

- **Guest:** Uses public pages and job browsing.
- **Authenticated user:** Uses protected pages and API operations.
- **Job poster:** Manages owned listings and reviews their applicants.
- **Applicant:** Applies to an eligible job and views their own applications.
- **Administrator:** Recognized as a possible stakeholder only; an
  administrator console and complete administrator workflow are out of scope.

The system does not currently enforce a complete server-side distinction
between poster and applicant roles. Route authorization by authenticated
identity and ownership must not be interpreted as proof of role-based access
control.

### 2.3 Operating environment

- Modern desktop or mobile browser with JavaScript enabled.
- Node.js server running Express.
- MongoDB deployment; application transactions require replica-set or sharded
  transaction support.
- Firebase project configured for the web client and Firebase Admin.

### 2.4 Constraints and assumptions

- Firebase Authentication is the source of authenticated identity.
- The API accepts Firebase ID tokens using the HTTP `Authorization: Bearer`
  header on protected routes.
- MongoDB job and application data use a legacy-compatible representation.
- Resume and portfolio information is provided as an HTTP(S) URL; files are
  not uploaded by the application.
- Production domains, credentials, CORS settings, and deployment health have
  to be configured and verified separately.

## 3. Functional Requirements

### 3.1 User Authentication

- **FR-1.1:** The system shall allow a user to register with a name, email,
  password, and photo URL.
- **FR-1.2:** The system shall allow a registered user to sign in using email
  and password.
- **FR-1.3:** The system shall provide Google sign-in through Firebase
  Authentication.
- **FR-1.4:** The system shall display useful success or error feedback for
  registration and sign-in operations.

### 3.2 Navigation

- **FR-2.1:** The navigation bar shall provide the project logo and links to
  Home, All Jobs, Applied Jobs, Add a Job, My Jobs, Blogs, and User Profile.
- **FR-2.2:** The Add a Job, My Jobs, and Applied Jobs links and user profile
  picture shall be visible only to signed-in users; guests shall see a Login
  option.
- **FR-2.3:** The footer shall provide project branding, copyright, contact
  information, social links, and address on standard pages. The not-found page
  shall not show the application navigation or footer.

### 3.3 Home Page

- **FR-3.1:** The home page shall provide a banner with a heading, descriptive
  text, and a search bar for job titles.
- **FR-3.2:** The home page shall provide job-category navigation for All Jobs,
  On-Site, Remote, Hybrid, and Part-Time listings.
- **FR-3.3:** The category tabs shall display a minimum of two job cards for
  each category. Each card shall display job title, poster name, posting
  date, deadline, salary range, applicant count, and a View Details action.
- **FR-3.4:** The home page shall provide at least two supporting content
  sections in addition to the job-category section.

### 3.4 Job Management

- **FR-4.1:** The All Jobs page shall display jobs in a table with columns for
  Job Title, Posting Date, Deadline, Salary, and a Details action.
- **FR-4.2:** A user shall be able to search job listings by title.
- **FR-4.3:** The All Jobs page shall present paginated results.
- **FR-4.4:** The private Add a Job page shall provide a form for banner URL,
  title, read-only poster details, category, salary, description,
  responsibilities, benefits, posting date, application deadline, and an
  applicant count initialized to zero.
- **FR-4.5:** The My Jobs page shall list the current user's job listings and
  provide update and delete actions. The system shall request confirmation
  before deletion.
- **FR-4.6:** The owner of a listing shall be able to update that listing.

### 3.5 Job Application

- **FR-5.1:** The job details page shall display the listing's available
  description, employer, dates, salary, category, responsibilities, benefits,
  and applicant count.
- **FR-5.2:** A guest requesting a protected job-details page shall be
  redirected to sign in and returned to the requested route after successful
  authentication.
- **FR-5.3:** The job details page shall provide an Apply action that opens an
  application modal.
- **FR-5.4:** The application form shall display the user's name and email as
  read-only information and accept a resume or portfolio URL.
- **FR-5.5:** A successful application shall be stored and the job's applicant
  count shall increase once.
- **FR-5.6:** The system shall reject an application when its deadline has
  passed or the applicant owns the job.
- **FR-5.7:** The Applied Jobs page shall list applications associated with
  the authenticated user.
- **FR-5.8:** The Applied Jobs page shall allow filtering by job category.

### 3.6 Other Pages

- **FR-6.1:** The system shall provide a Blogs page with the project’s static
  technical articles.
- **FR-6.2:** An unknown route shall display a not-found page with a return-to-
  home action and no application header/footer.

## 4. Non-Functional Requirements

- **NFR-1 Performance:** The website should load quickly and provide loading
  indicators while data is being fetched.
- **NFR-2 Security:** Firebase web configuration and MongoDB credentials shall
  be managed through environment configuration. Firebase ID tokens (signed
  JWTs) shall be verified to secure protected API routes. Private service
  credentials shall not be committed to source control.
- **NFR-3 Usability:** The interface shall be intuitive, visually appealing,
  uniquely designed, and maintain good contrast and alignment.
- **NFR-4 Responsiveness:** The interface shall support mobile, tablet, and
  desktop browser widths.
- **NFR-5 Maintainability:** The source shall be well structured with
  meaningful component names and folder organization; comments shall be used
  where necessary. Project requirements, design, and test evidence shall be
  maintained.

## 5. External Interfaces and Data

### 5.1 User interface

The user interface comprises the React single-page application, responsive
navigation, job forms and cards, authentication forms, application views, and
toast/dialog feedback.

### 5.2 API interface

Protected API calls carry a Firebase ID token as a Bearer token. Implemented
routes and request behavior are documented in `docs/API_REFERENCE.md`.

### 5.3 Data entities

- **Job:** MongoDB ObjectId, owner UID/email/name, title, category, description,
  responsibilities, benefits, date strings, salary text, and applicant count.
- **Application:** job ID, job snapshot, verified applicant UID/email/name,
  resume URL, and application timestamp.
- **Account:** Authentication profile stored by Firebase; the application does
  not maintain a separate MongoDB users collection.

### 5.4 System Models (UML)

The following diagrams represent the system boundary, deployment components,
application workflow, and implemented data entities. The complete printable
diagram pack is also provided as `docs/UML_DIAGRAMS.pdf`.

#### Use-case diagram

![JobPortal use cases](../docs/uml/use-case.png)

#### Three-tier component / architecture diagram

![JobPortal component architecture](../docs/uml/component-architecture.png)

#### Activity diagram: Apply for a Job

![Apply for a job activity](../docs/uml/apply-activity.png)

#### Data model

![JobPortal data model](../docs/uml/data-model.png)

## 6. Acceptance and Verification

Requirements are considered verified only at the evidence level stated in the
QA report. Unit tests validate selected backend rules; build and lint validate
the client toolchain. They do not prove a live Firebase sign-in, a complete
browser-to-database workflow, deployment configuration, or production
availability.

The current automated baseline is:

- Backend: 23 unit tests pass.
- Frontend: production build passes, with a large-bundle warning and a
  dependency `eval` warning.
- Frontend lint: passes.
- Live authenticated end-to-end tests: not run for this documentation review.

## 7. Out of Scope

In-app messaging, payments, AI/ML recommendations, a production admin panel,
resume file storage, and interview scheduling are outside the current project
scope.

## 8. Related Project Documents

- Proposal: `resources/Proporal_JobPortal.docx`
- Requirement traceability: `docs/REQUIREMENT_TRACEABILITY_CURRENT.md`
- Compliance report: `docs/SRS_COMPLIANCE_REPORT_CURRENT.md`
- Design and UML: `docs/PROJECT_DESIGN.md`, `docs/UML_DIAGRAMS.pdf`
- Test plan and results: `docs/TEST_PLAN.md`, `docs/QA_TEST_REPORT_CURRENT.md`
