import admin from 'firebase-admin';
import fs from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const KEY_FILE = path.join(__dirname, '..', '..', 'serviceAccountKey.json');

let db = null;

// Resolve credentials from (in priority order):
//   1. FIRESTORE_EMULATOR_HOST  -> local emulator, no real creds needed
//   2. FIREBASE_SERVICE_ACCOUNT -> full service-account JSON in an env var
//   3. GOOGLE_APPLICATION_CREDENTIALS / serviceAccountKey.json file
//   4. application default credentials
function resolveCredential() {
  if (process.env.FIRESTORE_EMULATOR_HOST) return null; // emulator ignores creds
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    return admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT));
  }
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS && fs.existsSync(process.env.GOOGLE_APPLICATION_CREDENTIALS)) {
    return admin.credential.cert(JSON.parse(fs.readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8')));
  }
  if (fs.existsSync(KEY_FILE)) {
    return admin.credential.cert(JSON.parse(fs.readFileSync(KEY_FILE, 'utf8')));
  }
  return admin.credential.applicationDefault();
}

// Firestore stores arrays/maps natively, so domain objects map 1:1 to documents.
// We just attach the doc id. undefined is illegal in Firestore, so we strip it on write.
function fromDoc(doc) {
  if (!doc || !doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}
function clean(obj) {
  const out = {};
  for (const [k, v] of Object.entries(obj)) if (v !== undefined) out[k] = v;
  return out;
}

const firestoreStore = {
  name: 'firestore',

  async init() {
    if (!admin.apps.length) {
      const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT;
      const cred = resolveCredential();
      admin.initializeApp({ ...(cred ? { credential: cred } : {}), ...(projectId ? { projectId } : {}) });
    }
    db = admin.firestore();
  },

  users: {
    async create(u) {
      await db.collection('users').doc(u.id).set(clean(u));
      return u;
    },
    async findByEmail(email) {
      const snap = await db.collection('users').where('email', '==', email).limit(1).get();
      return snap.empty ? null : fromDoc(snap.docs[0]);
    },
    async findByToken(token) {
      const snap = await db.collection('users').where('token', '==', token).limit(1).get();
      return snap.empty ? null : fromDoc(snap.docs[0]);
    },
  },

  reports: {
    async create(r) {
      await db.collection('reports').doc(r.id).set(clean(r));
      return fromDoc(await db.collection('reports').doc(r.id).get());
    },
    async findById(id) {
      return fromDoc(await db.collection('reports').doc(id).get());
    },
    // Small demo dataset -> fetch and filter in memory to avoid composite-index setup.
    async list({ patientId, status, sector } = {}) {
      const snap = await db.collection('reports').get();
      let rows = snap.docs.map(fromDoc);
      if (patientId) rows = rows.filter((r) => r.patient_id === patientId);
      if (status) rows = rows.filter((r) => r.status === status);
      if (sector) rows = rows.filter((r) => r.sector === sector);
      return rows.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    },
    async recent(cutoffISO) {
      const snap = await db.collection('reports').get();
      return snap.docs
        .map(fromDoc)
        .filter((r) => r.reported_date >= cutoffISO)
        .sort((a, b) => (a.reported_date < b.reported_date ? 1 : -1));
    },
    async update(id, patch) {
      await db.collection('reports').doc(id).set(clean(patch), { merge: true });
      return fromDoc(await db.collection('reports').doc(id).get());
    },
  },

  escalations: {
    async create(e) {
      const doc = { recipient_email: null, email_status: 'not_sent', emailed_at: null, ...e };
      await db.collection('escalations').doc(doc.id).set(clean(doc));
      return doc;
    },
    async findById(id) {
      return fromDoc(await db.collection('escalations').doc(id).get());
    },
    async update(id, patch) {
      await db.collection('escalations').doc(id).set(clean(patch), { merge: true });
      return fromDoc(await db.collection('escalations').doc(id).get());
    },
    async list() {
      const snap = await db.collection('escalations').get();
      return snap.docs.map(fromDoc).sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
    },
  },

  async reset() {
    for (const col of ['reports', 'escalations', 'users']) {
      const snap = await db.collection(col).get();
      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
    }
  },
};

export default firestoreStore;
