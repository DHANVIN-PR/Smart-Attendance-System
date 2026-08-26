const admin = require('firebase-admin');

let firebaseApp = null;
let firestoreDb = null;

try {
  if (!admin.apps.length) {
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
      });
    } else if (
      process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
    ) {
      firebaseApp = admin.initializeApp({
        credential: admin.credential.cert({
          projectId: process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
        })
      });
    } else {
      // Development fallback — token verification will be skipped
      firebaseApp = admin.initializeApp({
        projectId: process.env.FIREBASE_PROJECT_ID || 'smart-attendance-demo'
      });
      console.warn(
        '[Firebase] No service account credentials found. ' +
        'Token verification disabled — using header-based auth only. ' +
        'Set FIREBASE_SERVICE_ACCOUNT or FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY in .env'
      );
    }
    firestoreDb = admin.firestore();
    console.log('[Firebase] Admin SDK initialized.');
  } else {
    firebaseApp = admin.apps[0];
    firestoreDb = admin.firestore();
  }
} catch (err) {
  console.warn('[Firebase] Initialization error:', err.message);
}

/**
 * Verifies a Firebase ID token and returns the decoded token claims.
 * Returns null if verification fails or credentials are not configured.
 */
const verifyIdToken = async (idToken) => {
  try {
    if (!firebaseApp) return null;
    const decoded = await admin.auth().verifyIdToken(idToken);
    return decoded;
  } catch (err) {
    // Token may be expired or invalid
    return null;
  }
};

module.exports = {
  admin,
  db: firestoreDb,
  verifyIdToken
};
