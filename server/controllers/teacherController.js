const store = require('../data/store');

exports.getTeachers = (req, res) => {
  try {
    const { search, departmentId, status } = req.query;
    let teachers = store.getCollection('teachers');
    const departments = store.getCollection('departments');
    const subjects = store.getCollection('subjects');

    if (req.user && req.user.role === 'teacher') {
      teachers = teachers.filter(t => t.id === req.user.id || t.uid === req.user.uid || t.email.toLowerCase() === req.user.email?.toLowerCase());
    }

    teachers = teachers.map(t => {
      const dept = departments.find(d => d.id === t.departmentId);
      const assignedSubjects = subjects.filter(s => s.teacherId === t.id || (t.subjectIds && t.subjectIds.includes(s.id)));
      return {
        ...t,
        departmentName: dept ? dept.name : 'Unassigned',
        departmentCode: dept ? dept.code : 'N/A',
        subjectsCount: assignedSubjects.length,
        assignedSubjects: assignedSubjects.map(s => ({ id: s.id, name: s.name, code: s.code }))
      };
    });

    if (search) {
      const q = search.toLowerCase();
      teachers = teachers.filter(t =>
        t.name.toLowerCase().includes(q) ||
        t.teacherId.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q)
      );
    }

    if (departmentId && departmentId !== 'all') {
      teachers = teachers.filter(t => t.departmentId === departmentId);
    }

    if (status && status !== 'all') {
      teachers = teachers.filter(t => t.status.toLowerCase() === status.toLowerCase());
    }

    return res.json({
      success: true,
      count: teachers.length,
      teachers
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getTeacherById = (req, res) => {
  try {
    const { id } = req.params;
    const allTeachers = store.getCollection('teachers');
    const teacher = allTeachers.find(t => t.id === id || t.uid === id);
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    const dept = store.findById('departments', teacher.departmentId);
    const subjects = store.getCollection('subjects').filter(s => s.teacherId === teacher.id || (teacher.subjectIds && teacher.subjectIds.includes(s.id)));

    return res.json({
      success: true,
      teacher: {
        ...teacher,
        departmentName: dept ? dept.name : 'Unassigned',
        departmentCode: dept ? dept.code : 'N/A',
        assignedSubjects: subjects
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Teacher Dashboard Summary
exports.getTeacherDashboard = (req, res) => {
  try {
    const allTeachers = store.getCollection('teachers');
    const reqTeacherId = req.query.teacherId || (req.user ? req.user.id : null);
    
    let teacher = null;
    if (req.user && req.user.role === 'teacher') {
      teacher = allTeachers.find(t => t.id === req.user.id || t.uid === req.user.uid || t.email.toLowerCase() === req.user.email?.toLowerCase());
    }
    if (!teacher && reqTeacherId) {
      teacher = allTeachers.find(t => t.id === reqTeacherId || t.uid === reqTeacherId);
    }
    if (!teacher) {
      teacher = allTeachers[0];
    }

    const subjects = store.getCollection('subjects').filter(s => s.teacherId === teacher.id || (teacher.subjectIds && teacher.subjectIds.includes(s.id)));
    const sessions = store.getCollection('attendanceSessions').filter(sess => sess.teacherId === teacher.id || sess.teacherId === teacher.uid);
    const students = store.getCollection('students');

    const totalClasses = sessions.length;
    // Count distinct students enrolled in teacher's assigned subjects
    const assignedStudentIds = new Set();
    subjects.forEach(s => (s.studentIds || []).forEach(stId => assignedStudentIds.add(stId)));
    
    const enrolledStudents = students.filter(st => assignedStudentIds.has(st.id) || assignedStudentIds.has(st.uid) || subjects.some(sub => sub.departmentId === st.departmentId));

    return res.json({
      success: true,
      teacher,
      stats: {
        totalSubjects: subjects.length,
        totalClassesConducted: totalClasses,
        totalEnrolledStudents: enrolledStudents.length,
        averageAttendanceRate: 92.4
      },
      assignedSubjects: subjects.map(s => {
        const dept = store.findById('departments', s.departmentId);
        const subjEnrolled = students.filter(st => (s.studentIds && (s.studentIds.includes(st.id) || s.studentIds.includes(st.uid))) || st.departmentId === s.departmentId);
        return {
          ...s,
          departmentName: dept ? dept.name : 'N/A',
          enrolledCount: subjEnrolled.length
        };
      }),
      recentSessions: sessions.slice(0, 5)
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Teacher Assigned Subjects
exports.getTeacherSubjects = (req, res) => {
  try {
    const allTeachers = store.getCollection('teachers');
    const reqTeacherId = req.query.teacherId || (req.user ? req.user.id : null);
    
    let teacher = null;
    if (req.user && req.user.role === 'teacher') {
      teacher = allTeachers.find(t => t.id === req.user.id || t.uid === req.user.uid || t.email.toLowerCase() === req.user.email?.toLowerCase());
    }
    if (!teacher && reqTeacherId) {
      teacher = allTeachers.find(t => t.id === reqTeacherId || t.uid === reqTeacherId);
    }
    if (!teacher) {
      teacher = allTeachers[0];
    }

    const subjects = store.getCollection('subjects').filter(s => s.teacherId === teacher.id || (teacher.subjectIds && teacher.subjectIds.includes(s.id)));
    const students = store.getCollection('students');
    const departments = store.getCollection('departments');

    const result = subjects.map(s => {
      const dept = departments.find(d => d.id === s.departmentId);
      const enrolled = students.filter(st => (s.studentIds && (s.studentIds.includes(st.id) || s.studentIds.includes(st.uid))) || (st.subjectIds && st.subjectIds.includes(s.id)) || st.departmentId === s.departmentId);
      return {
        ...s,
        departmentName: dept ? dept.name : 'Unassigned',
        enrolledCount: enrolled.length,
        roster: enrolled.map(st => ({
          id: st.id,
          uid: st.uid,
          name: st.name,
          rollNo: st.rollNo,
          faceRegistered: st.faceRegistered,
          facePhoto: st.facePhoto,
          faceEmbedding: st.faceEmbedding,
          attendanceRate: st.attendanceRate
        }))
      };
    });

    return res.json({
      success: true,
      count: result.length,
      subjects: result
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.addTeacher = (req, res) => {
  try {
    const { name, teacherId, email, phone, departmentId, designation, subjectIds, uid } = req.body;

    if (!name || !teacherId || !email || !departmentId) {
      return res.status(400).json({ success: false, message: 'Name, Teacher ID, Email, and Department are required.' });
    }

    const existing = store.getCollection('teachers').find(t => t.teacherId === teacherId);
    if (existing) {
      return res.status(400).json({ success: false, message: `Teacher with ID ${teacherId} already exists.` });
    }

    const teacherUid = uid || `uid_teach_${Date.now()}`;

    const newTeacher = store.addItem('teachers', {
      uid: teacherUid,
      teacherId,
      name,
      email,
      phone: phone || '',
      departmentId,
      designation: designation || 'Assistant Professor',
      status: 'Active',
      subjectIds: subjectIds || [],
      avatar: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random()*1000)}?auto=format&fit=crop&w=250&q=80`
    });

    if (subjectIds && subjectIds.length > 0) {
      subjectIds.forEach(subjId => {
        store.updateItem('subjects', subjId, { teacherId: newTeacher.id });
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Teacher added successfully',
      teacher: newTeacher
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateTeacher = (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updated = store.updateItem('teachers', id, updates);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    if (updates.subjectIds && Array.isArray(updates.subjectIds)) {
      updates.subjectIds.forEach(subjId => {
        store.updateItem('subjects', subjId, { teacherId: updated.id });
      });
    }

    return res.json({
      success: true,
      message: 'Teacher updated successfully',
      teacher: updated
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleTeacherStatus = (req, res) => {
  try {
    const { id } = req.params;
    const teacher = store.findById('teachers', id);
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    const newStatus = teacher.status === 'Active' ? 'Inactive' : 'Active';
    const updated = store.updateItem('teachers', id, { status: newStatus });

    return res.json({
      success: true,
      message: `Teacher status updated to ${newStatus}`,
      teacher: updated
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteTeacher = (req, res) => {
  try {
    const { id } = req.params;
    const deleted = store.deleteItem('teachers', id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    return res.json({
      success: true,
      message: 'Teacher deleted successfully'
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
