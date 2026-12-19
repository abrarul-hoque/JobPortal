const admin = require("firebase-admin");

function initializeFirebaseAdmin() {
  if (admin.apps.length > 0) {
    return admin;
  }

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const configuredProjectId = process.env.FIREBASE_PROJECT_ID;

  if (serviceAccountJson) {
    const serviceAccount = JSON.parse(serviceAccountJson);
    if (configuredProjectId && configuredProjectId !== serviceAccount.project_id) {
      throw new Error(
        "FIREBASE_PROJECT_ID must match the service account project_id"
      );
    }
    if (serviceAccount.private_key) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
    }

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: configuredProjectId || serviceAccount.project_id,
    });
  } else {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      ...(configuredProjectId ? { projectId: configuredProjectId } : {}),
    });
  }

  return admin;
}

module.exports = initializeFirebaseAdmin;
