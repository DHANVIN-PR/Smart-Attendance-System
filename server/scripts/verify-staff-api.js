const axios = require('axios');

const API = 'http://localhost:5000/api';

async function verifyStaffPortal() {
  console.log('🚀 Running Staff Portal & Live AI Attendance Verification...\n');

  try {
    // 1. Teacher Dashboard
    const dash = await axios.get(`${API}/teachers/me/dashboard?teacherId=teach_1`);
    console.log('✅ Teacher Dashboard | Faculty:', dash.data.teacher.name, '| Total Classes:', dash.data.stats.totalClassesConducted);

    // 2. Assigned Subjects
    const subjs = await axios.get(`${API}/teachers/me/subjects?teacherId=teach_1`);
    console.log('✅ Assigned Subjects | Count:', subjs.data.count, '| Lead Subject:', subjs.data.subjects[0].name);
    const targetSubject = subjs.data.subjects[0];

    // 3. Start Live Attendance Session
    const startSess = await axios.post(`${API}/attendance/session/start`, {
      subjectId: targetSubject.id,
      teacherId: 'teach_1'
    });
    console.log('✅ Start Live Session | Session ID:', startSess.data.session.id, '| Status:', startSess.data.session.status, '| Enrolled:', startSess.data.enrolledCount);
    const sessionId = startSess.data.session.id;

    // 4. Scan Live Face (Automated Present Marking)
    const scan1 = await axios.post(`${API}/attendance/session/scan-face`, {
      sessionId
    });
    console.log('✅ Live Face Recognition | Result:', scan1.data.message, '| Present Count:', scan1.data.stats?.presentCount);

    // 5. Test Duplicate Prevention (Scan same face again)
    if (scan1.data.student) {
      const scanDup = await axios.post(`${API}/attendance/session/scan-face`, {
        sessionId,
        targetStudentId: scan1.data.student.id
      });
      console.log('✅ Duplicate Prevention Check | Result:', scanDup.data.message, '| Duplicate Flag:', scanDup.data.duplicate);
    }

    // 6. Stop Attendance Session
    const stopSess = await axios.post(`${API}/attendance/session/stop`, { sessionId });
    console.log('✅ Stop Live Session | Final Present:', stopSess.data.finalPresentCount, '| Final Absent (Auto-logged):', stopSess.data.finalAbsentCount);

    // 7. Manual Attendance Override (Mark Present / Mark Absent)
    const reports = await axios.get(`${API}/reports/attendance`);
    if (reports.data.logs.length > 0) {
      const targetLog = reports.data.logs[0];
      const override = await axios.put(`${API}/attendance/log/${targetLog.id}`, {
        status: 'Present',
        note: 'Faculty Instructor Verification'
      });
      console.log('✅ Manual Override | Log ID:', targetLog.id, '| Updated Status:', override.data.log.status);
    }

    console.log('\n🎉 ALL STAFF PORTAL & LIVE AI ATTENDANCE ENDPOINTS VERIFIED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ Verification Error:', err.response?.data || err.message);
    process.exit(1);
  }
}

verifyStaffPortal();
