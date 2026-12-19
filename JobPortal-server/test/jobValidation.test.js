const test = require("node:test");
const assert = require("node:assert/strict");
const { validateJobPayload } = require("../src/jobValidation");

function validJob(overrides = {}) {
  return {
    job_banner: "https://example.com/job.jpg",
    job_title: "Frontend Developer",
    job_category: "Remote",
    salary_range: "50000-80000 BDT",
    job_description: "Build accessible and responsive web applications.",
    job_responsibilities: "Develop React components and integration tests.",
    why_work_with_us: "Collaborative team and flexible work.",
    posting_date: "2026-11-21",
    application_deadline: "2026-12-21",
    ...overrides,
  };
}

test("accepts a valid job payload", () => {
  assert.equal(validateJobPayload(validJob()), null);
});

test("rejects a missing or non-object job payload", () => {
  assert.equal(validateJobPayload(null), "Job payload must be an object");
  assert.equal(validateJobPayload([]), "Job payload must be an object");
});

test("rejects an invalid category", () => {
  assert.equal(
    validateJobPayload(validJob({ job_category: "Contract" })),
    "Invalid job category"
  );
});

test("rejects an invalid banner URL", () => {
  assert.equal(
    validateJobPayload(validJob({ job_banner: "javascript:alert(1)" })),
    "Job banner must use HTTP or HTTPS"
  );
});

test("rejects deadline before posting date", () => {
  assert.equal(
    validateJobPayload(validJob({
      posting_date: "2026-12-21",
      application_deadline: "2026-11-21",
    })),
    "Application deadline cannot be before the posting date"
  );
});
