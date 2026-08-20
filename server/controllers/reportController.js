const store = require('../data/store');

exports.getAttendanceReports = (req, res) => {
  try {
    const { search, departmentId, subjectId, status, dateRange } = req.query;
    let logs = store.getCollection('attendanceLogs');

    if (search) {
      const q = search.toLowerCase();
      logs = logs.filter(l =>
        l.studentName.toLowerCase().includes(q) ||
        l.rollNo.toLowerCase().includes(q) ||
        l.subjectName.toLowerCase().includes(q)
      );
    }

    if (departmentId && departmentId !== 'all') {
      const dept = store.findById('departments', departmentId);
      if (dept) {
        logs = logs.filter(l => l.departmentName === dept.name || l.departmentId === departmentId);
      }
    }

    if (subjectId && subjectId !== 'all') {
      const subj = store.findById('subjects', subjectId);
      if (subj) {
        logs = logs.filter(l => l.subjectCode === subj.code || l.subjectId === subjectId);
      }
    }

    if (status && status !== 'all') {
      logs = logs.filter(l => l.status.toLowerCase() === status.toLowerCase());
    }

    // Summary calculations
    const total = logs.length;
    const present = logs.filter(l => l.status === 'Present').length;
    const late = logs.filter(l => l.status === 'Late').length;
    const absent = logs.filter(l => l.status === 'Absent').length;
    const attendancePercentage = total > 0 ? (((present + late) / total) * 100).toFixed(1) : 0;

    return res.json({
      success: true,
      count: total,
      summary: {
        total,
        present,
        late,
        absent,
        attendancePercentage
      },
      logs
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.exportAttendanceCSV = (req, res) => {
  try {
    const logs = store.getCollection('attendanceLogs');

    let csvContent = 'Log ID,Roll No,Student Name,Subject Code,Subject Name,Department,Date,Time,Status,Confidence\n';
    logs.forEach(l => {
      csvContent += `"${l.id}","${l.rollNo}","${l.studentName}","${l.subjectCode}","${l.subjectName}","${l.departmentName}","${l.date}","${l.time}","${l.status}","${l.confidence}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=Attendance_Report.csv');
    return res.status(200).send(csvContent);
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
