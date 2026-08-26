/**
 * store.js – Firestore-backed data store
 *
 * Keeps the same synchronous-looking API that all controllers already use:
 *   store.getCollection(name)          → array
 *   store.findById(collection, id)     → object | null
 *   store.addItem(collection, item)    → new object
 *   store.updateItem(collection, id)   → updated object | null
 *   store.deleteItem(collection, id)   → removed object | null
 *
 * All writes go to Firestore.  Reads use an in-memory cache that is loaded
 * once at startup (and refreshed whenever a write happens), so the controllers
 * stay synchronous and need zero changes.
 *
 * If Firestore is not configured / unavailable the store silently falls back
 * to the local db.json file so the app keeps working in demo mode.
 */

const fs   = require('fs');
const path = require('path');

// ── Firebase ──────────────────────────────────────────────────────────────────
let firestoreDb = null;
try {
  const { db } = require('../config/firebase');
  firestoreDb = db;
} catch (e) {
  console.warn('[store] Firebase not available, falling back to db.json');
}

const DATA_FILE = path.join(__dirname, 'db.json');

// ── Seed data (used when Firestore is empty OR as local fallback) ─────────────
const generateSampleEmbedding = () => {
  const vec = [];
  for (let i = 0; i < 128; i++) {
    vec.push(Number((Math.sin(i * 0.3) * 0.4 + (Math.random() * 0.2 - 0.1)).toFixed(6)));
  }
  return vec;
};

const SEED = {
  admin: {
    id: 'admin_1',
    uid: 'uid_admin_1',
    name: 'System Administrator',
    email: 'admin@smartattendance.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
  },
  departments: [
    { id: 'dept_cs', name: 'Computer Science & Engineering',          code: 'CSE',  head: 'Dr. Robert Vance',    studentCount: 145, subjectCount: 12 },
    { id: 'dept_ai', name: 'Artificial Intelligence & Data Science',  code: 'AIDS', head: 'Dr. Sarah Connor',    studentCount: 110, subjectCount: 10 },
    { id: 'dept_ee', name: 'Electrical & Electronics Engineering',    code: 'EEE',  head: 'Prof. Michael Faraday', studentCount: 95, subjectCount: 8 },
    { id: 'dept_it', name: 'Information Technology',                  code: 'IT',   head: 'Dr. Alan Turing',     studentCount: 120, subjectCount: 9  }
  ],
  subjects: [
    { id: 'subj_101', code: 'CS301', name: 'Data Structures & Algorithms',   departmentId: 'dept_cs', credits: 4, semester: '3rd Sem', teacherId: 'teach_1', studentIds: ['std_101','std_102','std_103'] },
    { id: 'subj_102', code: 'AI401', name: 'Machine Learning Fundamentals',  departmentId: 'dept_ai', credits: 4, semester: '5th Sem', teacherId: 'teach_2', studentIds: ['std_102','std_104'] },
    { id: 'subj_103', code: 'CS302', name: 'Database Management Systems',    departmentId: 'dept_cs', credits: 3, semester: '3rd Sem', teacherId: 'teach_1', studentIds: ['std_101','std_103'] },
    { id: 'subj_104', code: 'IT305', name: 'Web Application Development',    departmentId: 'dept_it', credits: 3, semester: '4th Sem', teacherId: 'teach_3', studentIds: ['std_104'] },
    { id: 'subj_105', code: 'EE201', name: 'Digital Electronics',            departmentId: 'dept_ee', credits: 4, semester: '2nd Sem', teacherId: 'teach_4', studentIds: ['std_105'] }
  ],
  teachers: [
    { id: 'teach_1', uid: 'uid_teach_1', teacherId: 'TCH-2024-01', name: 'Dr. Robert Vance',    email: 'robert.vance@smartattendance.com',    phone: '+1 (555) 234-5678', departmentId: 'dept_cs', designation: 'Professor & HOD',       status: 'Active', subjectIds: ['subj_101','subj_103'], avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80' },
    { id: 'teach_2', uid: 'uid_teach_2', teacherId: 'TCH-2024-02', name: 'Dr. Sarah Connor',    email: 'sarah.connor@smartattendance.com',    phone: '+1 (555) 345-6789', departmentId: 'dept_ai', designation: 'Associate Professor',    status: 'Active', subjectIds: ['subj_102'],              avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80' },
    { id: 'teach_3', uid: 'uid_teach_3', teacherId: 'TCH-2024-03', name: 'Prof. David Miller',  email: 'david.miller@smartattendance.com',    phone: '+1 (555) 456-7890', departmentId: 'dept_it', designation: 'Assistant Professor',   status: 'Active', subjectIds: ['subj_104'],              avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80' },
    { id: 'teach_4', uid: 'uid_teach_4', teacherId: 'TCH-2024-04', name: 'Prof. Michael Faraday',email: 'michael.faraday@smartattendance.com', phone: '+1 (555) 567-8901', departmentId: 'dept_ee', designation: 'Professor',              status: 'Active', subjectIds: ['subj_105'],              avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80' }
  ],
  students: [
    { id: 'std_101', uid: 'uid_std_101', rollNo: '2024-CSE-001', name: 'Alex Mercer',    email: 'alex.mercer@smartattendance.com',    phone: '+1 (555) 901-2345', departmentId: 'dept_cs', semester: '3rd Sem', status: 'Active',   faceRegistered: true,  registeredAt: '2026-01-15T10:30:00Z', facePhoto: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80', faceEmbedding: generateSampleEmbedding(), attendanceRate: 94.5, subjectIds: ['subj_101','subj_103'] },
    { id: 'std_102', uid: 'uid_std_102', rollNo: '2024-AIDS-012', name: 'Emma Watson',    email: 'emma.watson@smartattendance.com',    phone: '+1 (555) 901-6789', departmentId: 'dept_ai', semester: '5th Sem', status: 'Active',   faceRegistered: true,  registeredAt: '2026-01-18T14:20:00Z', facePhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80', faceEmbedding: generateSampleEmbedding(), attendanceRate: 98.2, subjectIds: ['subj_101','subj_102'] },
    { id: 'std_103', uid: 'uid_std_103', rollNo: '2024-CSE-045', name: 'James Reynolds', email: 'james.r@smartattendance.com',         phone: '+1 (555) 901-1122', departmentId: 'dept_cs', semester: '3rd Sem', status: 'Active',   faceRegistered: false, registeredAt: null,                   facePhoto: null, faceEmbedding: null, attendanceRate: 82.0, subjectIds: ['subj_101','subj_103'] },
    { id: 'std_104', uid: 'uid_std_104', rollNo: '2024-IT-008',  name: 'Sophia Chen',    email: 'sophia.chen@smartattendance.com',    phone: '+1 (555) 901-3344', departmentId: 'dept_it', semester: '4th Sem', status: 'Active',   faceRegistered: true,  registeredAt: '2026-02-01T09:15:00Z', facePhoto: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80', faceEmbedding: generateSampleEmbedding(), attendanceRate: 91.0, subjectIds: ['subj_102','subj_104'] },
    { id: 'std_105', uid: 'uid_std_105', rollNo: '2024-EEE-022', name: 'Lucas Vance',    email: 'lucas.vance@smartattendance.com',    phone: '+1 (555) 901-5566', departmentId: 'dept_ee', semester: '2nd Sem', status: 'Inactive', faceRegistered: false, registeredAt: null,                   facePhoto: null, faceEmbedding: null, attendanceRate: 65.0, subjectIds: ['subj_105'] }
  ],
  attendanceSessions: [
    { id: 'sess_901', subjectId: 'subj_101', teacherId: 'teach_1', date: '2026-08-19', time: '09:00 AM', presentCount: 28, absentCount: 3, lateCount: 2, status: 'Completed', recognitionMode: 'Face AI Webcam' },
    { id: 'sess_902', subjectId: 'subj_102', teacherId: 'teach_2', date: '2026-08-19', time: '10:30 AM', presentCount: 32, absentCount: 1, lateCount: 0, status: 'Completed', recognitionMode: 'Face AI Webcam' },
    { id: 'sess_903', subjectId: 'subj_104', teacherId: 'teach_3', date: '2026-08-20', time: '09:00 AM', presentCount: 25, absentCount: 4, lateCount: 1, status: 'Completed', recognitionMode: 'Face AI Camera'  }
  ],
  attendanceLogs: [
    { id: 'log_1', sessionId: 'sess_901', studentId: 'std_101', studentUid: 'uid_std_101', subjectId: 'subj_101', teacherId: 'teach_1', studentName: 'Alex Mercer',    rollNo: '2024-CSE-001',  subjectName: 'Data Structures & Algorithms',  subjectCode: 'CS301', departmentName: 'Computer Science & Engineering',         date: '2026-08-19', time: '09:05 AM', status: 'Present', confidence: '98.6%' },
    { id: 'log_2', sessionId: 'sess_901', studentId: 'std_102', studentUid: 'uid_std_102', subjectId: 'subj_101', teacherId: 'teach_1', studentName: 'Emma Watson',    rollNo: '2024-AIDS-012', subjectName: 'Data Structures & Algorithms',  subjectCode: 'CS301', departmentName: 'Artificial Intelligence & Data Science', date: '2026-08-19', time: '09:02 AM', status: 'Present', confidence: '99.1%' },
    { id: 'log_3', sessionId: 'sess_901', studentId: 'std_103', studentUid: 'uid_std_103', subjectId: 'subj_101', teacherId: 'teach_1', studentName: 'James Reynolds', rollNo: '2024-CSE-045',  subjectName: 'Data Structures & Algorithms',  subjectCode: 'CS301', departmentName: 'Computer Science & Engineering',         date: '2026-08-19', time: '09:25 AM', status: 'Late',    confidence: 'Manual Verification' },
    { id: 'log_4', sessionId: 'sess_902', studentId: 'std_104', studentUid: 'uid_std_104', subjectId: 'subj_102', teacherId: 'teach_2', studentName: 'Sophia Chen',    rollNo: '2024-IT-008',   subjectName: 'Machine Learning Fundamentals', subjectCode: 'AI401', departmentName: 'Information Technology',                  date: '2026-08-19', time: '10:33 AM', status: 'Present', confidence: '97.4%' },
    { id: 'log_5', sessionId: 'sess_902', studentId: 'std_105', studentUid: 'uid_std_105', subjectId: 'subj_102', teacherId: 'teach_2', studentName: 'Lucas Vance',    rollNo: '2024-EEE-022',  subjectName: 'Machine Learning Fundamentals', subjectCode: 'AI401', departmentName: 'Electrical & Electronics Engineering',    date: '2026-08-19', time: '10:30 AM', status: 'Absent',  confidence: '0%' }
  ]
};

// ── Collections stored as Firestore top-level collections ─────────────────────
// admin is a single document at /config/admin
const ARRAY_COLLECTIONS = ['departments','subjects','teachers','students','attendanceSessions','attendanceLogs'];

// ── Helpers ───────────────────────────────────────────────────────────────────
const makeId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2,7)}`;

/** Strip undefined values — Firestore rejects them */
const clean = (obj) => JSON.parse(JSON.stringify(obj));

// ── StoreEngine ───────────────────────────────────────────────────────────────
class StoreEngine {
  constructor() {
    // In-memory cache – controllers read from this synchronously
    this.data = {
      admin: { ...SEED.admin },
      departments: [],
      subjects: [],
      teachers: [],
      students: [],
      attendanceSessions: [],
      attendanceLogs: []
    };
    this._useFirestore = false;
    this._ready = false;

    // Start async init — controllers called before this resolves get the
    // seed data via the JSON fallback initialised below.
    this._init().catch(err => console.error('[store] init error:', err));
  }

  // ── Initialisation ──────────────────────────────────────────────────────────
  async _init() {
    if (firestoreDb) {
      try {
        await this._loadFromFirestore();
        this._useFirestore = true;
        console.log('[store] Connected to Firestore ✓');
      } catch (err) {
        console.warn('[store] Firestore load failed, using db.json:', err.message);
        this._loadFromFile();
      }
    } else {
      this._loadFromFile();
    }
    this._ready = true;
  }

  // ── Firestore: load all collections into cache ──────────────────────────────
  async _loadFromFirestore() {
    // Load admin singleton
    const adminDoc = await firestoreDb.collection('config').doc('admin').get();
    if (adminDoc.exists) {
      this.data.admin = adminDoc.data();
    } else {
      // First run — seed admin
      await firestoreDb.collection('config').doc('admin').set(clean(SEED.admin));
      this.data.admin = { ...SEED.admin };
    }

    // Load array collections
    for (const col of ARRAY_COLLECTIONS) {
      const snapshot = await firestoreDb.collection(col).get();
      if (snapshot.empty) {
        // First run — seed this collection
        const seedItems = SEED[col] || [];
        const batch = firestoreDb.batch();
        seedItems.forEach(item => {
          const ref = firestoreDb.collection(col).doc(item.id);
          batch.set(ref, clean(item));
        });
        if (seedItems.length) await batch.commit();
        this.data[col] = [...seedItems];
      } else {
        this.data[col] = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      }
    }
  }

  // ── JSON fallback ───────────────────────────────────────────────────────────
  _loadFromFile() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const content = fs.readFileSync(DATA_FILE, 'utf8');
        this.data = JSON.parse(content);
      } else {
        this.data = JSON.parse(JSON.stringify(SEED)); // deep clone
        this._saveFile();
      }
    } catch (err) {
      console.error('[store] File load error:', err.message);
      this.data = JSON.parse(JSON.stringify(SEED));
    }
  }

  _saveFile() {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error('[store] File save error:', err.message);
    }
  }

  // ── Refresh cache from Firestore after a write ──────────────────────────────
  async _refreshCollection(col) {
    if (!this._useFirestore || !firestoreDb) return;
    try {
      const snapshot = await firestoreDb.collection(col).get();
      this.data[col] = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    } catch (err) {
      console.warn(`[store] Cache refresh failed for ${col}:`, err.message);
    }
  }

  // ── Public API (synchronous — reads from in-memory cache) ───────────────────

  getCollection(name) {
    return this.data[name] || [];
  }

  findById(collectionName, id) {
    if (!id) return null;
    return (this.data[collectionName] || []).find(item => item.id === id) || null;
  }

  addItem(collectionName, item) {
    const newItem = {
      ...item,
      id: item.id || makeId(collectionName.slice(0, 4)),
      createdAt: new Date().toISOString()
    };

    // Update cache immediately (synchronous)
    if (!this.data[collectionName]) this.data[collectionName] = [];
    this.data[collectionName].unshift(newItem);

    // Persist asynchronously
    if (this._useFirestore && firestoreDb) {
      firestoreDb.collection(collectionName).doc(newItem.id).set(clean(newItem))
        .then(() => this._refreshCollection(collectionName))
        .catch(err => {
          console.error(`[store] Firestore add error (${collectionName}):`, err.message);
          this._saveFile(); // fallback
        });
    } else {
      this._saveFile();
    }

    return newItem;
  }

  updateItem(collectionName, id, updates) {
    const col = this.data[collectionName] || [];
    const idx = col.findIndex(item => item.id === id);
    if (idx === -1) return null;

    const updated = { ...col[idx], ...updates, updatedAt: new Date().toISOString() };
    this.data[collectionName][idx] = updated;

    if (this._useFirestore && firestoreDb) {
      firestoreDb.collection(collectionName).doc(id).set(clean(updated))
        .then(() => this._refreshCollection(collectionName))
        .catch(err => {
          console.error(`[store] Firestore update error (${collectionName}):`, err.message);
          this._saveFile();
        });
    } else {
      this._saveFile();
    }

    return updated;
  }

  deleteItem(collectionName, id) {
    const col = this.data[collectionName] || [];
    const idx = col.findIndex(item => item.id === id);
    if (idx === -1) return null;

    const [removed] = this.data[collectionName].splice(idx, 1);

    if (this._useFirestore && firestoreDb) {
      firestoreDb.collection(collectionName).doc(id).delete()
        .then(() => this._refreshCollection(collectionName))
        .catch(err => {
          console.error(`[store] Firestore delete error (${collectionName}):`, err.message);
          this._saveFile();
        });
    } else {
      this._saveFile();
    }

    return removed;
  }

  // ── Admin update (singleton doc) ────────────────────────────────────────────
  updateAdmin(updates) {
    this.data.admin = { ...this.data.admin, ...updates };
    if (this._useFirestore && firestoreDb) {
      firestoreDb.collection('config').doc('admin').set(clean(this.data.admin))
        .catch(err => console.error('[store] Admin update error:', err.message));
    } else {
      this._saveFile();
    }
    return this.data.admin;
  }
}

const store = new StoreEngine();
module.exports = store;
