const admin = require('firebase-admin');

let firebaseApp = null;
let firestoreDb = null;

try {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    firestoreDb = admin.firestore();
    console.log('Firebase Admin initialized with Service Account.');
  } else {
    // Standard initialization with project ID for development or emulator
    firebaseApp = admin.initializeApp({
      projectId: process.env.FIREBASE_PROJECT_ID || 'smart-attendance-demo'
    });
    firestoreDb = admin.firestore();
    console.log('Firebase Admin initialized with default Project ID.');
  }
} catch (err) {
  console.warn('Firebase Admin initialization notice:', err.message);
}

module.exports = {
  admin,
  db: firestoreDb
};
