// ============================================================
//  FIREBASE БАПТАУЫ — мына мәндерді өз жобаңыздікімен ауыстырыңыз
//  (Firebase Console -> Project settings -> Your apps -> Web app)
// ============================================================
const FIREBASE_CONFIG = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_PROJECT_ID",
  appId: "PASTE_APP_ID"
};

// Админдердің Google email-дері (барлық студенттің нәтижесін көреді).
// Дәл осы email-ді firestore.rules файлында да жазу керек.
const ADMIN_EMAILS = ["ADMIN_EMAIL_HERE"];
