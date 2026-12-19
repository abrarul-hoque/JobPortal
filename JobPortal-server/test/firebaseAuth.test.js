const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createFirebaseAuthMiddleware,
  requireRole,
} = require("../src/middleware/firebaseAuth");

test("rejects protected requests without a bearer token", async () => {
  const admin = {
    apps: [{}],
    auth: () => ({
      verifyIdToken: async () => ({ uid: "u1", email: "u1@example.com" }),
    }),
  };
  const middleware = createFirebaseAuthMiddleware(admin);
  const req = { headers: {} };
  let status;
  let nextCalled = false;
  const res = {
    status(code) {
      status = code;
      return this;
    },
    send() {
      return this;
    },
  };

  await middleware(req, res, () => {
    nextCalled = true;
  });

  assert.equal(status, 401);
  assert.equal(nextCalled, false);
});

test("attaches verified uid and ignores client identity", async () => {
  const admin = {
    apps: [{}],
    auth: () => ({
      verifyIdToken: async () => ({
        uid: "verified-user",
        email: "verified@example.com",
        role: "recruiter",
      }),
    }),
  };
  const middleware = createFirebaseAuthMiddleware(admin);
  const req = {
    headers: { authorization: "Bearer valid-token" },
  };
  let nextCalled = false;
  const res = {
    status() {
      return this;
    },
    send() {
      return this;
    },
  };

  await middleware(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.uid, "verified-user");
  assert.equal(req.user.email, "verified@example.com");
  assert.equal(req.user.role, "recruiter");
});

test("reports a Firebase project mismatch without exposing verifier details", async () => {
  const admin = {
    apps: [{}],
    auth: () => ({
      verifyIdToken: async () => {
        const error = new Error("sensitive verifier details");
        error.code = "auth/argument-error";
        throw error;
      },
    }),
  };
  const middleware = createFirebaseAuthMiddleware(admin);
  const req = { headers: { authorization: "Bearer invalid-token" } };
  let status;
  let body;
  const res = {
    status(code) {
      status = code;
      return this;
    },
    send(responseBody) {
      body = responseBody;
      return this;
    },
  };
  const originalConsoleError = console.error;
  console.error = () => {};

  try {
    await middleware(req, res, () => {});
  } finally {
    console.error = originalConsoleError;
  }

  assert.equal(status, 401);
  assert.equal(
    body.message,
    "Authorization token does not match the backend Firebase project."
  );
  assert.equal(JSON.stringify(body).includes("sensitive verifier details"), false);
});

test("requireRole rejects an authenticated wrong-role user", () => {
  const middleware = requireRole("recruiter");
  let status;
  const req = { user: { role: "seeker" } };
  const res = {
    status(code) {
      status = code;
      return this;
    },
    send() {
      return this;
    },
  };

  middleware(req, res, () => {});
  assert.equal(status, 403);
});
