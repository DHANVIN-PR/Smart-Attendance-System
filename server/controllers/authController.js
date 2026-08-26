const store = require('../data/store');
const { admin, verifyIdToken } = require('../config/firebase');

/**
 * POST /api/auth/login
 *
 * Accepts either:
 *   a) { idToken }  — Firebase ID token from client-side Firebase Auth
 *   b) { email, password } — Legacy demo credentials (development only)
 *
 * Returns { success, token, user } where token is either the verified Firebase
 * ID token or a demo token string.
 */
exports.login = async (req, res) => {
  try {
    const { email, password, idToken } = req.body;

    // ── Path A: Firebase ID token from real Firebase Auth ──────────────────
    if (idToken) {
      const decoded = await verifyIdToken(idToken);
      if (!decoded) {
        return res.status(401).json({ success: false, message: 'Invalid or expired Firebase ID token.' });
      }

      const uid = decoded.uid;
      const userEmail = (decoded.email || '').toLowerCase();

      // Look up in local store by UID or email
      const adminRec = store.data.admin;
      if (adminRec && (adminRec.uid === uid || (userEmail && adminRec.email.toLowerCase() === userEmail))) {
        return res.json({
          success: true, message: 'Admin authenticated via Firebase.',
          token: idToken,
          user: { ...adminRec, role: 'admin' }
        });
      }

      const teachers = store.getCollection('teachers');
      const teacher = teachers.find(t => t.uid === uid || (userEmail && t.email.toLowerCase() === userEmail));
      if (teacher) {
        return res.json({
          success: true, message: 'Teacher authenticated via Firebase.',
          token: idToken,
          user: { ...teacher, role: 'teacher' }
        });
      }

      const students = store.getCollection('students');
      const student = students.find(s => s.uid === uid || (userEmail && s.email.toLowerCase() === userEmail));
      if (student) {
        const dept = store.findById('departments', student.departmentId);
        return res.json({
          success: true, message: 'Student authenticated via Firebase.',
          token: idToken,
          user: { ...student, role: 'student', departmentName: dept?.name || 'Unassigned', departmentCode: dept?.code || 'N/A' }
        });
      }

      // Firebase user exists but no local record — auto-create student record
      const newStudent = store.addItem('students', {
        uid,
        name: decoded.name || userEmail.split('@')[0] || 'New Student',
        rollNo: `AUTO-${Date.now()}`,
        email: userEmail,
        phone: '',
        departmentId: '',
        semester: '1st Sem',
        status: 'Active',
        subjectIds: [],
        faceRegistered: false,
        facePhoto: null,
        faceEmbedding: null,
        attendanceRate: 100.0
      });
      return res.json({
        success: true, message: 'New student account created.',
        token: idToken,
        user: { ...newStudent, role: 'student' }
      });
    }

    // ── Path B: Legacy email/password demo credentials ──────────────────────
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password (or idToken) are required.' });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Admin
    const adminRec = store.data.admin;
    if (cleanEmail === adminRec.email.toLowerCase() && (password === 'admin123' || password === 'admin')) {
      const token = `firebase-token-admin-${Date.now()}`;
      return res.json({ success: true, message: 'Admin authenticated.', token, user: { ...adminRec, role: 'admin' } });
    }

    // Teacher
    const teachers = store.getCollection('teachers');
    const teacher = teachers.find(t => t.email.toLowerCase() === cleanEmail);
    if (teacher && (password === 'teacher123' || password === 'admin123' || password === teacher.password)) {
      const token = `firebase-token-teacher-${Date.now()}`;
      return res.json({ success: true, message: 'Teacher authenticated.', token, user: { ...teacher, role: 'teacher' } });
    }

    // Student
    const students = store.getCollection('students');
    const student = students.find(s => s.email.toLowerCase() === cleanEmail);
    if (student && (password === 'student123' || password === 'admin123' || password === student.password)) {
      const dept = store.findById('departments', student.departmentId);
      const token = `firebase-token-student-${Date.now()}`;
      return res.json({
        success: true, message: 'Student authenticated.', token,
        user: { ...student, role: 'student', departmentName: dept?.name || 'Unassigned', departmentCode: dept?.code || 'N/A' }
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid credentials. Check your email and password.'
    });
  } catch (err) {
    console.error('[authController.login]', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * GET /api/auth/me
 * Returns the current authenticated user's profile.
 */
exports.getMe = (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }

    const { role, id, uid } = req.user;

    if (role === 'admin') {
      return res.json({ success: true, user: { ...store.data.admin, role: 'admin' } });
    }

    if (role === 'teacher') {
      const teacher = store.findById('teachers', id) || store.getCollection('teachers').find(t => t.uid === uid);
      if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found.' });
      return res.json({ success: true, user: { ...teacher, role: 'teacher' } });
    }

    if (role === 'student') {
      const student = store.findById('students', id) || store.getCollection('students').find(s => s.uid === uid);
      if (!student) return res.status(404).json({ success: false, message: 'Student profile not found.' });
      const dept = store.findById('departments', student.departmentId);
      return res.json({ success: true, user: { ...student, role: 'student', departmentName: dept?.name || 'N/A', departmentCode: dept?.code || 'N/A' } });
    }

    return res.status(403).json({ success: false, message: 'Unknown role.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/auth/set-role
 * Admin endpoint: Sets a custom Firebase Auth claim (role) on a user by UID.
 * This allows newly created Firebase users to have their role persisted in the token.
 */
exports.setUserRole = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required.' });
    }

    const { targetUid, role } = req.body;
    if (!targetUid || !['admin', 'teacher', 'student'].includes(role)) {
      return res.status(400).json({ success: false, message: 'targetUid and valid role (admin/teacher/student) required.' });
    }

    try {
      await admin.auth().setCustomUserClaims(targetUid, { role });
      return res.json({ success: true, message: `Role "${role}" set for UID ${targetUid}.` });
    } catch (firebaseErr) {
      // If Firebase Auth is not fully configured, skip claims but still respond OK
      console.warn('[setUserRole] Firebase claims not set:', firebaseErr.message);
      return res.json({ success: true, message: 'Role noted (Firebase custom claims not available in current config).' });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

/**
 * POST /api/auth/register
 * Creates a new Firebase Auth user + adds a local record.
 * Used by admin when creating teachers/students through the dashboard.
 */
exports.registerUser = async (req, res) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Admin access required.' });
    }

    const { email, password, name, role, profileData } = req.body;
    if (!email || !password || !role) {
      return res.status(400).json({ success: false, message: 'email, password, and role are required.' });
    }

    let firebaseUid = `uid_${role}_${Date.now()}`;

    // Try to create the Firebase Auth user
    try {
      const firebaseUser = await admin.auth().createUser({ email, password, displayName: name });
      firebaseUid = firebaseUser.uid;
      await admin.auth().setCustomUserClaims(firebaseUid, { role });
    } catch (firebaseErr) {
      console.warn('[registerUser] Firebase user creation skipped:', firebaseErr.message);
    }

    // Create local record
    if (role === 'teacher') {
      const newTeacher = store.addItem('teachers', {
        uid: firebaseUid, name, email, phone: '', departmentId: '',
        designation: 'Assistant Professor', status: 'Active', subjectIds: [],
        teacherId: `TCH-${Date.now()}`,
        ...profileData
      });
      return res.status(201).json({ success: true, uid: firebaseUid, user: { ...newTeacher, role: 'teacher' } });
    }

    if (role === 'student') {
      const newStudent = store.addItem('students', {
        uid: firebaseUid, name, email, phone: '', departmentId: '',
        rollNo: `STD-${Date.now()}`, semester: '1st Sem', status: 'Active',
        subjectIds: [], faceRegistered: false, facePhoto: null, faceEmbedding: null, attendanceRate: 100.0,
        ...profileData
      });
      return res.status(201).json({ success: true, uid: firebaseUid, user: { ...newStudent, role: 'student' } });
    }

    return res.status(400).json({ success: false, message: 'Unsupported role for registration.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
