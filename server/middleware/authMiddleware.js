const store = require('../data/store');
const { verifyIdToken } = require('../config/firebase');

/**
 * Authentication middleware.
 *
 * Priority order:
 * 1. Firebase ID token in Authorization: Bearer <token>  (production)
 * 2. Custom firebase-token-<role>-<ts> + x-user-* headers (dev / demo fallback)
 * 3. Plain x-user-* headers without a real token             (dev only)
 *
 * After resolving identity, req.user is populated with:
 *   { uid, id, email, role, name, departmentId }
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const rawToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    // ── 1. Try Firebase ID token verification ──────────────────────────────────
    if (rawToken && !rawToken.startsWith('firebase-token-')) {
      const decoded = await verifyIdToken(rawToken);
      if (decoded) {
        // Token is valid. Resolve the user record from local store using the UID.
        const uid = decoded.uid;
        const role = decoded.role || decoded['role'] || resolveRoleFromClaims(decoded);

        const userRecord = resolveUserByUid(uid, role);
        if (userRecord) {
          req.user = { ...userRecord, uid };
          return next();
        }

        // UID not found in local store — still allow through with token claims
        req.user = {
          uid,
          id: uid,
          email: decoded.email || '',
          role: role || 'student',
          name: decoded.name || decoded.email || uid
        };
        return next();
      }
      // Fall through if token verification fails (e.g. expired)
    }

    // ── 2. Dev/demo custom token + x-user-* headers ───────────────────────────
    const xUserId = req.headers['x-user-id'] || '';
    const xUserRole = req.headers['x-user-role'] || '';
    const xUserEmail = req.headers['x-user-email'] || '';

    if (xUserRole && xUserEmail) {
      const userRecord = resolveUserByEmailAndRole(xUserEmail, xUserRole, xUserId);
      if (userRecord) {
        req.user = userRecord;
        return next();
      }
    }

    // ── 3. Demo custom token only (role extracted from token string) ───────────
    if (rawToken && rawToken.startsWith('firebase-token-')) {
      const parts = rawToken.split('-');
      const role = parts[2]; // firebase-token-<role>-<timestamp>
      const userRecord = resolveUserByEmailAndRole(xUserEmail, role, xUserId);
      if (userRecord) {
        req.user = userRecord;
        return next();
      }
    }

    // ── 4. No auth at all – default admin context for dev ─────────────────────
    const admin = store.data.admin;
    req.user = {
      uid: admin.uid || admin.id,
      id: admin.id,
      email: admin.email,
      role: 'admin',
      name: admin.name
    };
    return next();
  } catch (err) {
    console.error('[authMiddleware] error:', err.message);
    return res.status(401).json({ success: false, message: 'Authentication error.' });
  }
};

// ── Helpers ──────────────────────────────────────────────────────────────────

function resolveRoleFromClaims(decoded) {
  if (decoded.role) return decoded.role;
  if (decoded.admin) return 'admin';
  return 'student';
}

function resolveUserByUid(uid, role) {
  if (!uid) return null;

  if (role === 'admin' || !role) {
    const admin = store.data.admin;
    if (admin && (admin.uid === uid || admin.id === uid)) {
      return { uid: admin.uid || admin.id, id: admin.id, email: admin.email, role: 'admin', name: admin.name };
    }
  }

  const teachers = store.getCollection('teachers');
  const teacher = teachers.find(t => t.uid === uid || t.id === uid);
  if (teacher) {
    return { uid: teacher.uid || teacher.id, id: teacher.id, email: teacher.email, role: 'teacher', name: teacher.name, departmentId: teacher.departmentId };
  }

  const students = store.getCollection('students');
  const student = students.find(s => s.uid === uid || s.id === uid);
  if (student) {
    return { uid: student.uid || student.id, id: student.id, email: student.email, role: 'student', name: student.name, departmentId: student.departmentId };
  }

  return null;
}

function resolveUserByEmailAndRole(email, role, xUserId) {
  if (!email && !xUserId) return null;
  const cleanEmail = (email || '').toLowerCase();

  if (role === 'admin') {
    const admin = store.data.admin;
    if (!admin) return null;
    const match = !cleanEmail || admin.email.toLowerCase() === cleanEmail;
    if (match) {
      return { uid: admin.uid || admin.id, id: admin.id, email: admin.email, role: 'admin', name: admin.name };
    }
  }

  if (role === 'teacher') {
    const teachers = store.getCollection('teachers');
    const teacher =
      (xUserId && teachers.find(t => t.id === xUserId || t.uid === xUserId)) ||
      (cleanEmail && teachers.find(t => t.email.toLowerCase() === cleanEmail));
    if (teacher) {
      return { uid: teacher.uid || teacher.id, id: teacher.id, email: teacher.email, role: 'teacher', name: teacher.name, departmentId: teacher.departmentId };
    }
  }

  if (role === 'student') {
    const students = store.getCollection('students');
    const student =
      (xUserId && students.find(s => s.id === xUserId || s.uid === xUserId)) ||
      (cleanEmail && students.find(s => s.email.toLowerCase() === cleanEmail));
    if (student) {
      return { uid: student.uid || student.id, id: student.id, email: student.email, role: 'student', name: student.name, departmentId: student.departmentId };
    }
  }

  return null;
}

module.exports = authMiddleware;
