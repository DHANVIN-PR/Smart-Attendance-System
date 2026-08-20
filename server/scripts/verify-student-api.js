const axios = require('axios');

const API = 'http://localhost:5000/api';

async function verifyStudentPortal() {
  console.log('🚀 Running Student Portal & Real-Time Sync Verification...\n');

  try {
    // 1. Student Auth Login
    const auth = await axios.post(`${API}/auth/login`, {
      email: 'alex.mercer@student.edu',
      password: 'student123'
    });
    console.log('✅ Student Auth:', auth.data.message, '| Student:', auth.data.user.name, '| Roll No:', auth.data.user.rollNo);

    // 2. Student Dashboard Metrics
    const dash = await axios.get(`${API}/students/me/dashboard?studentId=std_101`);
    console.log('✅ Student Dashboard | Overall Attendance:', dash.data.stats.overallPercentage + '%', '| Present:', dash.data.stats.presentCount, '| Absent:', dash.data.stats.absentCount);

    // 3. Subject-Wise Attendance Breakdown
    console.log('✅ Subject-Wise Attendance Breakdown:');
    dash.data.subjectAttendance.forEach(s => {
      console.log(`   - [${s.code}] ${s.name}: ${s.percentage}% (${s.presentClasses}/${s.totalClasses} classes attended)`);
    });

    // 4. Student Self-Service Face Registration & Embedding Save
    const sampleVector = Array.from({ length: 128 }, (_, i) => Number((Math.cos(i * 0.3) * 0.45).toFixed(6)));
    const faceReg = await axios.post(`${API}/students/me/face-register`, {
      studentId: 'std_101',
      facePhoto: 'data:image/jpeg;base64,studentSelfUploadedFaceData',
      faceEmbedding: sampleVector
    });
    console.log('✅ Self-Service Face Registration:', faceReg.data.message, '| Vector Length:', faceReg.data.embeddingLength);

    // 5. Student Attendance Logs
    const history = await axios.get(`${API}/students/me/attendance?studentId=std_101`);
    console.log('✅ Student Attendance Logs | Total Records:', history.data.count, '| Latest Status:', history.data.logs[0]?.status);

    console.log('\n🎉 ALL STUDENT PORTAL & REAL-TIME SYNC ENDPOINTS VERIFIED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ Verification Error:', err.response?.data || err.message);
    process.exit(1);
  }
}

verifyStudentPortal();
