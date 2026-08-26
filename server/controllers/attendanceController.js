const store = require('../data/store');
const EventEmitter = require('events');

// Central Event Emitter for Real-Time Sync across Staff and Student Portals
const liveAttendanceEmitter = new EventEmitter();
liveAttendanceEmitter.setMaxListeners(50);

// Active live sessions in-memory cache
const activeLiveSessions = {};

// Helper: Calculate 128-d Euclidean Distance
const calculateEuclideanDistance = (vecA, vecB) => {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 999;
  let sum = 0;
  for (let i = 0; i < vecA.length; i++) {
    const diff = vecA[i] - vecB[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
};

exports.getStats = (_req, res) => {
  try {
    const students = store.getCollection('students');
    const teachers = store.getCollection('teachers');
    const subjects = store.getCollection('subjects');
    const departments = store.getCollection('departments');
    const logs = store.getCollection('attendanceLogs');

    const totalStudents = students.length;
    const activeStudents = students.filter(s => s.status === 'Active').length;
    const faceRegisteredStudents = students.filter(s => s.faceRegistered).length;
    const totalTeachers = teachers.filter(t => t.status === 'Active').length;
    const totalSubjects = subjects.length;

    const presentLogs = logs.filter(l => l.status === 'Present').length;
    const lateLogs = logs.filter(l => l.status === 'Late').length;
    const absentLogs = logs.filter(l => l.status === 'Absent').length;
    const totalLogs = logs.length || 1;

    const overallRate = Number((((presentLogs + (lateLogs * 0.5)) / totalLogs) * 100).toFixed(1));

    const dailyStats = [
      { day: 'Mon', present: 94, late: 4, absent: 2 },
      { day: 'Tue', present: 91, late: 6, absent: 3 },
      { day: 'Wed', present: 96, late: 3, absent: 1 },
      { day: 'Thu', present: 89, late: 7, absent: 4 },
      { day: 'Fri', present: 95, late: 3, absent: 2 }
    ];

    const departmentStats = departments.map(d => {
      const deptStudents = students.filter(s => s.departmentId === d.id);
      const avgRate = deptStudents.length > 0
        ? (deptStudents.reduce((acc, curr) => acc + (curr.attendanceRate || 90), 0) / deptStudents.length).toFixed(1)
        : 90.0;
      return {
        id: d.id,
        name: d.name,
        code: d.code,
        studentCount: deptStudents.length,
        averageAttendance: Number(avgRate)
      };
    });

    return res.json({
      success: true,
      stats: {
        totalStudents,
        activeStudents,
        faceRegisteredStudents,
        totalTeachers,
        totalSubjects,
        overallAttendanceRate: overallRate,
        distribution: { present: presentLogs, late: lateLogs, absent: absentLogs },
        dailyStats,
        departmentStats
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.getRecentSessions = (_req, res) => {
  try {
    const sessions = store.getCollection('attendanceSessions');
    const subjects = store.getCollection('subjects');
    const teachers = store.getCollection('teachers');

    const enrichedSessions = sessions.map(sess => {
      const subj = subjects.find(s => s.id === sess.subjectId);
      const teacher = teachers.find(t => t.id === sess.teacherId);
      return {
        ...sess,
        subjectName: subj ? subj.name : 'Unknown Subject',
        subjectCode: subj ? subj.code : 'N/A',
        teacherName: teacher ? teacher.name : 'Unassigned'
      };
    });

    return res.json({ success: true, sessions: enrichedSessions });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// --- LIVE ATTENDANCE SESSION CONTROLLERS ---

// 1. Start Session
exports.startLiveSession = (req, res) => {
  try {
    const { subjectId } = req.body;
    if (!subjectId) {
      return res.status(400).json({ success: false, message: 'subjectId is required.' });
    }

    const subject = store.findById('subjects', subjectId);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found.' });
    }

    // Resolve teacher from the authenticated user (not from body to prevent spoofing)
    const requestingTeacherId = req.user ? req.user.id : null;
    const teachers = store.getCollection('teachers');
    const teacher = (requestingTeacherId && teachers.find(t => t.id === requestingTeacherId || t.uid === requestingTeacherId))
      || store.findById('teachers', subject.teacherId)
      || teachers[0];

    // Verify teacher is assigned to this subject (teachers cannot start sessions for other teachers' subjects)
    if (req.user && req.user.role === 'teacher') {
      const isAssigned = subject.teacherId === teacher?.id || (teacher?.subjectIds || []).includes(subjectId);
      if (!isAssigned) {
        return res.status(403).json({ success: false, message: 'You are not assigned to teach this subject.' });
      }
    }

    // Get enrolled students — prefer explicit studentIds list, fallback to department
    const allStudents = store.getCollection('students');
    const enrolledStudents = subject.studentIds && subject.studentIds.length > 0
      ? allStudents.filter(st => subject.studentIds.includes(st.id) || subject.studentIds.includes(st.uid))
      : allStudents.filter(st => st.departmentId === subject.departmentId && st.status === 'Active');

    const newSession = store.addItem('attendanceSessions', {
      subjectId: subject.id,
      teacherId: teacher.id,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      presentCount: 0,
      absentCount: enrolledStudents.length,
      lateCount: 0,
      status: 'Live In-Progress',
      recognitionMode: 'AI Webcam Multi-Face'
    });

    // Cache active session state
    activeLiveSessions[newSession.id] = {
      session: newSession,
      subject,
      teacher,
      enrolledStudents,
      recognizedStudentIds: new Set(),
      logs: [],
      unknownFaces: []
    };

    // Broadcast session start event
    liveAttendanceEmitter.emit('attendance_update', {
      type: 'SESSION_START',
      sessionId: newSession.id,
      subjectName: subject.name,
      timestamp: new Date().toISOString()
    });

    return res.status(201).json({
      success: true,
      message: 'Live attendance session started successfully.',
      session: newSession,
      subject,
      enrolledCount: enrolledStudents.length
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 2. Scan Live Face (Face Recognition & Automated Present Marking)
exports.scanLiveFace = (req, res) => {
  try {
    const { sessionId, faceEmbedding, targetStudentId, faceSnapshot } = req.body;

    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'sessionId is required.' });
    }

    const sessionState = activeLiveSessions[sessionId];
    const sessionRecord = store.findById('attendanceSessions', sessionId);

    if (!sessionRecord) {
      return res.status(404).json({ success: false, message: 'Active session not found.' });
    }

    const enrolled = (() => {
      const subj = store.findById('subjects', sessionRecord.subjectId);
      const allStudents = store.getCollection('students');
      if (subj && subj.studentIds && subj.studentIds.length > 0) {
        return allStudents.filter(st => subj.studentIds.includes(st.id) || subj.studentIds.includes(st.uid));
      }
      return allStudents.filter(st => subj && st.departmentId === subj.departmentId);
    })();

    let matchedStudent = null;
    let confidenceScore = 95.0;

    // Matching logic: If explicit target ID passed or vector matching
    if (targetStudentId) {
      matchedStudent = enrolled.find(st => st.id === targetStudentId);
    } else if (Array.isArray(faceEmbedding) && faceEmbedding.length > 0) {
      let minDistance = 999;
      enrolled.forEach(st => {
        if (st.faceEmbedding && st.faceEmbedding.length === faceEmbedding.length) {
          const dist = calculateEuclideanDistance(faceEmbedding, st.faceEmbedding);
          if (dist < minDistance) {
            minDistance = dist;
            matchedStudent = st;
          }
        }
      });

      if (minDistance > 0.8) {
        // Unrecognized face threshold
        const unknownRecord = {
          id: `unk_${Date.now()}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          snapshot: faceSnapshot || null
        };

        if (sessionState) {
          sessionState.unknownFaces.push(unknownRecord);
        }

        return res.json({
          success: true,
          matched: false,
          message: 'Face detected but unrecognized. Added to unknown faces queue.',
          unknownRecord
        });
      }

      confidenceScore = Number((Math.max(85, (1 - minDistance) * 100)).toFixed(1));
    } else {
      // Pick random registered student for live simulation demo
      const registered = enrolled.filter(st => st.faceRegistered);
      if (registered.length > 0) {
        matchedStudent = registered[Math.floor(Math.random() * registered.length)];
      } else {
        matchedStudent = enrolled[0];
      }
    }

    if (!matchedStudent) {
      return res.json({ success: true, matched: false, message: 'No registered student matched.' });
    }

    // Check duplicate attendance
    const existingLogs = store.getCollection('attendanceLogs');
    const isAlreadyMarked = existingLogs.some(l => l.sessionId === sessionId && l.studentId === matchedStudent.id);

    if (isAlreadyMarked) {
      return res.json({
        success: true,
        matched: true,
        duplicate: true,
        message: `${matchedStudent.name} is already marked Present for this session.`,
        student: matchedStudent
      });
    }

    // Create new Present Attendance Log
    const subj = store.findById('subjects', sessionRecord.subjectId);
    const dept = store.findById('departments', matchedStudent.departmentId);

    const newLog = store.addItem('attendanceLogs', {
      sessionId: sessionRecord.id,
      studentId: matchedStudent.id,
      studentUid: matchedStudent.uid || matchedStudent.id,
      studentName: matchedStudent.name,
      rollNo: matchedStudent.rollNo,
      subjectId: sessionRecord.subjectId,
      subjectName: subj ? subj.name : 'Curriculum Subject',
      subjectCode: subj ? subj.code : 'N/A',
      teacherId: sessionRecord.teacherId,
      departmentName: dept ? dept.name : 'Department',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'Present',
      confidence: `${confidenceScore}%`
    });

    // Update Session Counters
    const currentPresentCount = (sessionRecord.presentCount || 0) + 1;
    const currentAbsentCount = Math.max(0, enrolled.length - currentPresentCount);

    store.updateItem('attendanceSessions', sessionId, {
      presentCount: currentPresentCount,
      absentCount: currentAbsentCount
    });

    // Real-Time Event Broadcast for Student Portal Near-Real-Time Sync!
    const updateEvent = {
      type: 'ATTENDANCE_MARKED',
      sessionId: sessionRecord.id,
      studentId: matchedStudent.id,
      studentName: matchedStudent.name,
      rollNo: matchedStudent.rollNo,
      subjectCode: subj ? subj.code : 'N/A',
      subjectName: subj ? subj.name : 'N/A',
      status: 'Present',
      timestamp: newLog.time,
      log: newLog
    };

    liveAttendanceEmitter.emit('attendance_update', updateEvent);

    return res.json({
      success: true,
      matched: true,
      duplicate: false,
      message: `Marked Present: ${matchedStudent.name}`,
      student: matchedStudent,
      log: newLog,
      stats: {
        presentCount: currentPresentCount,
        absentCount: currentAbsentCount
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 3. Stop Session (Auto-marks remaining enrolled students as Absent)
exports.stopLiveSession = (req, res) => {
  try {
    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ success: false, message: 'sessionId is required.' });
    }

    const sessionRecord = store.findById('attendanceSessions', sessionId);
    if (!sessionRecord) {
      return res.status(404).json({ success: false, message: 'Session not found.' });
    }

    const subj = store.findById('subjects', sessionRecord.subjectId);
    const allStudents = store.getCollection('students');
    const enrolledStudents = subj && subj.studentIds && subj.studentIds.length > 0
      ? allStudents.filter(st => subj.studentIds.includes(st.id) || subj.studentIds.includes(st.uid))
      : allStudents.filter(st => subj && st.departmentId === subj.departmentId && st.status === 'Active');
    const existingLogs = store.getCollection('attendanceLogs').filter(l => l.sessionId === sessionId);

    const presentStudentIds = new Set(existingLogs.map(l => l.studentId));

    // Auto-mark absent for un-marked enrolled students
    let absentAdded = 0;
    enrolledStudents.forEach(st => {
      if (!presentStudentIds.has(st.id)) {
        const dept = store.findById('departments', st.departmentId);
        store.addItem('attendanceLogs', {
          sessionId: sessionRecord.id,
          studentId: st.id,
          studentUid: st.uid || st.id,
          studentName: st.name,
          rollNo: st.rollNo,
          subjectId: sessionRecord.subjectId,
          subjectName: subj ? subj.name : 'Subject',
          subjectCode: subj ? subj.code : 'N/A',
          teacherId: sessionRecord.teacherId,
          departmentName: dept ? dept.name : 'Department',
          date: sessionRecord.date,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          status: 'Absent',
          confidence: 'Auto System Log'
        });
        absentAdded++;
      }
    });

    const finalPresentCount = existingLogs.filter(l => l.status === 'Present' || l.status === 'Late').length;
    const finalAbsentCount = absentAdded;

    const updatedSession = store.updateItem('attendanceSessions', sessionId, {
      status: 'Completed',
      presentCount: finalPresentCount,
      absentCount: finalAbsentCount
    });

    delete activeLiveSessions[sessionId];

    // Broadcast Session Stop Event
    liveAttendanceEmitter.emit('attendance_update', {
      type: 'SESSION_COMPLETED',
      sessionId: sessionRecord.id,
      subjectName: subj ? subj.name : 'Class',
      timestamp: new Date().toISOString()
    });

    return res.json({
      success: true,
      message: 'Live attendance session stopped and finalized.',
      session: updatedSession,
      finalPresentCount,
      finalAbsentCount
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 4. Manual Attendance Log Override (Mark Present / Mark Absent / Edit)
exports.updateAttendanceLog = (req, res) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'New status is required (Present, Late, Absent).' });
    }

    const updatedLog = store.updateItem('attendanceLogs', id, {
      status,
      confidence: note ? `Manual: ${note}` : 'Manual Override'
    });

    if (!updatedLog) {
      return res.status(404).json({ success: false, message: 'Attendance log record not found.' });
    }

    // Broadcast manual override event to Student Portal
    liveAttendanceEmitter.emit('attendance_update', {
      type: 'ATTENDANCE_OVERRIDE',
      logId: updatedLog.id,
      studentId: updatedLog.studentId,
      status: updatedLog.status,
      timestamp: new Date().toISOString()
    });

    return res.json({
      success: true,
      message: `Attendance status updated to ${status}`,
      log: updatedLog
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 5. SSE Stream for Real-Time Synchronization across Portals
exports.getAttendanceStream = (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const onUpdate = (data) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  liveAttendanceEmitter.on('attendance_update', onUpdate);

  req.on('close', () => {
    liveAttendanceEmitter.removeListener('attendance_update', onUpdate);
  });
};
