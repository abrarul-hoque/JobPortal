const test = require("node:test");
const assert = require("node:assert/strict");
const { ObjectId } = require("mongodb");
const {
  applicationOwnerQuery,
  listJobApplicants,
  submitApplication,
} = require("../src/applicationService");

const jobId = new ObjectId().toString();
const applicant = {
  uid: "seeker-1",
  email: "seeker@example.com",
  name: "Job Seeker",
};

function createHarness({
  job = {
    _id: new ObjectId(jobId),
    job_title: "Backend Developer",
    job_category: "Remote",
    salary_range: "80000-100000 BDT / Month",
    ownerUid: "recruiter-1",
    ownerEmail: "recruiter@example.com",
    application_deadline: "2099-12-31",
    applicants_number: 2,
  },
  existingApplication = null,
  insertError = null,
} = {}) {
  const calls = { insert: 0, update: 0, ended: false, inserted: null };
  const session = {
    async withTransaction(callback) {
      return callback();
    },
    async endSession() {
      calls.ended = true;
    },
  };
  const client = { startSession: () => session };
  const jobsCollection = {
    async findOne() {
      return job;
    },
    async updateOne(filter, update, options) {
      calls.update += 1;
      assert.equal(options.session, session);
      assert.equal(filter._id.toString(), jobId);
      assert.ok(Array.isArray(update));
      return { matchedCount: 1 };
    },
  };
  const applicationsCollection = {
    async findOne() {
      return existingApplication;
    },
    async insertOne(application, options) {
      calls.insert += 1;
      calls.inserted = application;
      assert.equal(options.session, session);
      if (insertError) throw insertError;
      return { insertedId: new ObjectId() };
    },
  };

  return {
    calls,
    args: {
      jobId,
      resumeLink: "https://example.com/resume.pdf",
      user: applicant,
      ObjectId,
      jobsCollection,
      applicationsCollection,
      client,
      now: new Date("2026-11-21T00:00:00Z"),
    },
  };
}

test("requires a verified user identity", async () => {
  const harness = createHarness();
  const result = await submitApplication({ ...harness.args, user: null });
  assert.equal(result.status, 401);
  assert.equal(harness.calls.insert, 0);
});

test("builds applied-job queries only from verified identity", () => {
  assert.deepEqual(applicationOwnerQuery(applicant), {
    $or: [
      { seekerUid: "seeker-1" },
      { appliedUser: "seeker@example.com" },
    ],
  });
  assert.throws(() => applicationOwnerQuery(null), /Verified user identity/);
});

test("requires authentication and a valid job id to view applicants", async () => {
  const queries = { jobs: 0, applications: 0 };
  const args = {
    jobId,
    user: null,
    ObjectId,
    jobsCollection: {
      async findOne() {
        queries.jobs += 1;
        return null;
      },
    },
    applicationsCollection: {
      find() {
        queries.applications += 1;
        throw new Error("Applicants must not be queried");
      },
    },
  };

  const unauthenticated = await listJobApplicants(args);
  const invalidId = await listJobApplicants({ ...args, user: applicant, jobId: "invalid" });
  assert.equal(unauthenticated.status, 401);
  assert.equal(invalidId.status, 400);
  assert.deepEqual(queries, { jobs: 0, applications: 0 });
});

test("only the job owner can read applicant details", async () => {
  const calls = { applications: 0 };
  const result = await listJobApplicants({
    jobId,
    user: applicant,
    ObjectId,
    jobsCollection: {
      async findOne() {
        return {
          _id: new ObjectId(jobId),
          ownerUid: "another-user",
          ownerEmail: "another@example.com",
        };
      },
    },
    applicationsCollection: {
      find() {
        calls.applications += 1;
        throw new Error("Applicants must not be queried");
      },
    },
  });

  assert.equal(result.status, 403);
  assert.equal(calls.applications, 0);
});

test("returns only applicant contact, resume, and application-date fields to the owner", async () => {
  const storedApplicants = [{
    _id: new ObjectId(),
    applicantName: "Candidate",
    applicantEmail: "candidate@example.com",
    resumeLink: "https://example.com/portfolio",
    appliedAt: new Date("2026-11-21T00:00:00Z"),
    seekerUid: "private-seeker-uid",
    appliedUser: "private@example.com",
  }, {
    _id: new ObjectId(),
    appliedUser: "legacy@example.com",
    resumeUrl: "https://example.com/legacy-resume",
  }];
  const calls = { query: null, options: null, sort: null };
  const result = await listJobApplicants({
    jobId,
    user: { uid: "recruiter-1", email: "recruiter@example.com" },
    ObjectId,
    jobsCollection: {
      async findOne(query) {
        assert.equal(query._id.toString(), jobId);
        return {
          _id: new ObjectId(jobId),
          job_title: "Backend Developer",
          ownerUid: "recruiter-1",
        };
      },
    },
    applicationsCollection: {
      find(query, options) {
        calls.query = query;
        calls.options = options;
        return {
          sort(sort) {
            calls.sort = sort;
            return { toArray: async () => storedApplicants };
          },
        };
      },
    },
  });

  assert.equal(result.status, 200);
  assert.deepEqual(calls.query, { jobId });
  assert.deepEqual(calls.options.projection, {
    applicantName: 1,
    applicantEmail: 1,
    appliedUser: 1,
    resumeLink: 1,
    resumeUrl: 1,
    appliedAt: 1,
  });
  assert.deepEqual(calls.sort, { appliedAt: -1 });
  assert.deepEqual(result.body.applicants, [{
    _id: storedApplicants[0]._id,
    applicantName: "Candidate",
    applicantEmail: "candidate@example.com",
    resumeLink: "https://example.com/portfolio",
    appliedAt: storedApplicants[0].appliedAt,
  }, {
    _id: storedApplicants[1]._id,
    applicantName: "legacy",
    applicantEmail: "legacy@example.com",
    resumeLink: "https://example.com/legacy-resume",
    appliedAt: undefined,
  }]);
  assert.equal(result.body.job.job_title, "Backend Developer");
});

test("rejects malformed or non-http resume or portfolio links", async () => {
  const harness = createHarness();
  const result = await submitApplication({
    ...harness.args,
    resumeLink: "javascript:alert(1)",
  });
  assert.equal(result.status, 400);
  assert.equal(harness.calls.insert, 0);
});

test("rejects an invalid job id and an oversized resume URL", async () => {
  const harness = createHarness();
  const invalidId = await submitApplication({ ...harness.args, jobId: "invalid" });
  const oversizedUrl = await submitApplication({
    ...harness.args,
    resumeLink: `https://example.com/${"a".repeat(2050)}`,
  });
  assert.equal(invalidId.status, 400);
  assert.equal(oversizedUrl.status, 400);
  assert.equal(harness.calls.insert, 0);
});

test("rejects missing jobs and invalid job deadlines", async () => {
  const missingJob = createHarness({ job: null });
  const missingResult = await submitApplication(missingJob.args);
  assert.equal(missingResult.status, 404);

  const invalidDeadline = createHarness({
    job: {
      _id: new ObjectId(jobId),
      ownerUid: "recruiter",
      application_deadline: "not-a-date",
    },
  });
  const invalidDeadlineResult = await submitApplication(invalidDeadline.args);
  assert.equal(invalidDeadlineResult.status, 400);
  assert.equal(invalidDeadline.calls.insert, 0);
});

test("rejects applications to the user's own job", async () => {
  const harness = createHarness({
    job: {
      _id: new ObjectId(jobId),
      ownerUid: applicant.uid,
      application_deadline: "2099-12-31",
    },
  });
  const result = await submitApplication(harness.args);
  assert.equal(result.status, 403);
  assert.equal(result.body.message, "you cannot apply to your own job");
  assert.equal(harness.calls.insert, 0);
  assert.equal(harness.calls.update, 0);
});

test("rejects applications after the deadline", async () => {
  const harness = createHarness({
    job: {
      _id: new ObjectId(jobId),
      ownerUid: "recruiter",
      application_deadline: "2020-01-01",
    },
  });
  const result = await submitApplication(harness.args);
  assert.equal(result.status, 422);
  assert.equal(result.body.message, "Application deadline is expired");
  assert.equal(harness.calls.insert, 0);
  assert.equal(harness.calls.update, 0);
});

test("rejects duplicate applications before changing the count", async () => {
  const harness = createHarness({
    existingApplication: { _id: new ObjectId() },
  });
  const result = await submitApplication(harness.args);
  assert.equal(result.status, 409);
  assert.equal(harness.calls.insert, 0);
  assert.equal(harness.calls.update, 0);
});

test("saves verified identity and application timestamp with count in one transaction", async () => {
  const harness = createHarness();
  const result = await submitApplication(harness.args);

  assert.equal(result.status, 201);
  assert.equal(result.body.applicantCount, 3);
  assert.equal(harness.calls.insert, 1);
  assert.equal(harness.calls.update, 1);
  assert.equal(harness.calls.inserted.seekerUid, applicant.uid);
  assert.equal(harness.calls.inserted.applicantEmail, applicant.email);
  assert.equal(harness.calls.inserted.applicantName, applicant.name);
  assert.equal(harness.calls.inserted.job_category, "Remote");
  assert.equal(harness.calls.inserted.salary_range, "80000-100000 BDT / Month");
  assert.equal(harness.calls.inserted.appliedAt.toISOString(), "2026-11-21T00:00:00.000Z");
  assert.equal(harness.calls.ended, true);
});

test("maps unique-index conflicts to duplicate application responses", async () => {
  const harness = createHarness({ insertError: { code: 11000 } });
  const result = await submitApplication(harness.args);
  assert.equal(result.status, 409);
  assert.equal(harness.calls.update, 0);
  assert.equal(harness.calls.ended, true);
});

test("always closes the transaction session after unexpected database errors", async () => {
  const harness = createHarness();
  harness.args.jobsCollection.findOne = async () => {
    throw new Error("database unavailable");
  };
  await assert.rejects(submitApplication(harness.args), /database unavailable/);
  assert.equal(harness.calls.ended, true);
});
