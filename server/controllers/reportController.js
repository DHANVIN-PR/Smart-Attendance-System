const store = require('../data/store');

exports.getAttendanceReports = (req, res) => {
  try {
    const { search, departmentId, subjectId, status, dateFrom, dateTo } = req.query;
    let logs = store.getCollection('attendanceLogs');

    // ── Role-based scoping ──────────────────────────────────────────────────
    if (req.user) {
      if (req.user.role === 'teacher') {
        // Teachers see only logs for their assigned subjects
        const subjects = store.getCollection('subjects');
        const teacherSubjectIds = subjects
          .filter(s => s.teacherId === req.user.id || (store.findById('teachers', req.user.id)?.subjectIds || []).includes(s.id))
          .map(s => s.id);
        logs = logs.filter(l => teacherSubjectIds.includes(l.subjectId) || l.teacherId === req.user.id);
      } else if (req.user.role === 'student') {
        // Students see only their own logs
        logs = logs.filter(l => l.studentId === req.user.id || l.studentUid === req.user.uid);
      }
      // Admins see all
    }

    // ── Filters ─────────────────────────────────────────────────────────────
    if (search) {
      const q = search.toLowerCase();
      logs = logs.filter(l =>
        (l.studentName || '').toLowerCase().includes(q) ||
        (l.rollNo || '').toLowerCase().includes(q) ||
        (l.subjectName || '').toLowerCase().includes(q)
      );
    }

    if (departmentId && departmentId !== 'all') {
      const dept = store.findById('departments', departmentId);
      if (dept) {
        logs = logs.filter(l => l.departmentName === dept.name || l.departmentId === departmentId);
      }
    }

    if (subjectId && subjectId !== 'all') {
      logs = logs.filter(l => l.subjectId === subjectId || l.subjectCode === store.findById('subjects', subjectId)?.code);
    }

    if (status && status !== 'all') {
      logs = logs.filter(l => l.status.toLowerCase() === status.toLowerCase());
    }

    if (dateFrom) {
      logs = logs.filter(l => l.date >= dateFrom);
    }

    if (dateTo) {
      logs = logs.filter(l => l.date <= dateTo);
    }

    // ── Summary ─────────────────────────────────────────────────────────────
    const total = logs.length;
    const present = logs.filter(l => l.status === 'Present').length;
    const late = logs.filter(l => l.status === 'Late').length;
    const absent = logs.filter(l => l.status === 'Absent').length;
    const attendancePercentage = total > 0 ? Number((((present + late) / total) * 100).toFixed(1)) : 0;

    return res.json({
      success: true,
      count: total,
      summary: { total, present, late, absent, attendancePercentage },
      logs
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.exportAttendanceCSV = (req, res) => {
  try {
    // Re-use the same scoping as getAttendanceReports
    let logs = store.getCollection('attendanceLogs');

    if (req.user) {
      if (req.user.role === 'teacher') {
        const subjects = store.getCollection('subjects');
        const teacherSubjectIds = subjects
          .filter(s => s.teacherId === req.user.id)
          .map(s => s.id);
        logs = logs.filter(l => teacherSubjectIds.includes(l.subjectId) || l.teacherId === req.user.id);
      } else if (req.user.role === 'student') {
        logs = logs.filter(l => l.studentId === req.user.id || l.studentUid === req.user.uid);
      }
    }

    const escape = (v) => `"${String(v || '').replace(/"/g, '""')}"`;

    let csv = 'Log ID,Roll No,Student Name,Subject Code,Subject Name,Teacher ID,Department,Date,Time,Status,Confidence\n';
    logs.forEach(l => {
      csv += [
        escape(l.id), escape(l.rollNo), escape(l.studentName),
        escape(l.subjectCode), escape(l.subjectName), escape(l.teacherId),
        escape(l.departmentName), escape(l.date), escape(l.time),
        escape(l.status), escape(l.confidence)
      ].join(',') + '\n';
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=Attendance_Report.csv');
    return res.status(200).send(csv);
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
