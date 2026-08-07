import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import sqliteStore from './sqlite.js';
import firestoreStore from './firestore.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KEY_FILE = path.join(__dirname, '..', '..', 'serviceAccountKey.json');

// Firestore is used only when we can actually authenticate to it. Otherwise we
// fall back to SQLite so the server always boots — no Firebase setup required.
function firebaseConfigured() {
  return Boolean(
    process.env.FIRESTORE_EMULATOR_HOST ||
      process.env.FIREBASE_SERVICE_ACCOUNT ||
      (process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)) ||
      fs.existsSync(KEY_FILE)
  );
}

// DB_BACKEND=firestore|sqlite forces a choice; otherwise auto-detect.
const chosen = (process.env.DB_BACKEND || (firebaseConfigured() ? 'firestore' : 'sqlite')).toLowerCase();

export const store = chosen === 'firestore' ? firestoreStore : sqliteStore;
export const BACKEND = store.name;

export async function initStore() {
  await store.init();
  return store;
}
