function createFirebaseAuthMiddleware(admin) {
  return async function verifyFirebaseToken(req, res, next) {
    if (!admin.apps.length) {
      return res.status(503).send({
        message: "Authentication service is not configured",
      });
    }

    const authorization = req.headers.authorization;
    if (!authorization || !authorization.startsWith("Bearer ")) {
      return res.status(401).send({ message: "Authorization token required" });
    }

    const idToken = authorization.slice("Bearer ".length).trim();
    if (!idToken) {
      return res.status(401).send({ message: "Authorization token required" });
    }

    try {
      const decodedToken = await admin.auth().verifyIdToken(idToken);
      req.user = {
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: decodedToken.name,
        role: decodedToken.role || "seeker",
        emailVerified: decodedToken.email_verified === true,
      };
      next();
    } catch (error) {
      const errorCode = error && error.code;
      console.error("Firebase ID token verification failed:", errorCode || "unknown");

      const message = errorCode === "auth/id-token-expired"
        ? "Authorization token expired. Please sign in again."
        : errorCode === "auth/argument-error"
          ? "Authorization token does not match the backend Firebase project."
          : "Invalid or expired authorization token";
      return res.status(401).send({ message });
    }
  };
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).send({ message: "Authentication required" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).send({ message: "Forbidden for this account role" });
    }

    next();
  };
}

module.exports = {
  createFirebaseAuthMiddleware,
  requireRole,
};
