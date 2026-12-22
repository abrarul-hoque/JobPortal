# JobPortal UML Diagrams

These diagrams describe the implemented client/API/database boundaries and
the key user and application workflows. Their source images are stored beside
this document; the Word and PDF versions package the same diagrams for
printing.

## 1. Use-Case Diagram

![JobPortal use cases](uml/use-case.png)

**Actors:** Guest and authenticated user. Authentication is common to both
job-poster and applicant tasks. A separate administrator workflow is not
implemented.

## 2. Component / Deployment View

![JobPortal component view](uml/component-architecture.png)

Firebase Authentication manages client sign-in; Firebase Admin verifies ID
tokens in the API. MongoDB stores jobs and applications. The client creates
application-summary PDFs locally.

## 3. Apply-for-Job Activity Diagram

![Apply for a job activity](uml/apply-activity.png)

The API is the authoritative point for token, owner, deadline, duplicate, and
transaction checks. Client-side checks are only for user feedback.

## 4. Data Model Diagram

![JobPortal data model](uml/data-model.png)

`jobs` and `appliedJobs` are MongoDB collections. An application stores a
string job ID and verified seeker identity; the database enforces partial
unique indexes for new UID/email identifiers. Firebase Authentication owns
account records; there is no MongoDB users collection.
