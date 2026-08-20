const axios = require('axios');

const API = 'http://localhost:5000/api';

async function verifyAll() {
  console.log('🚀 Running Admin Portal API Automated Verification...\n');

  try {
    // 1. Health
    const health = await axios.get(`${API}/health`);
    console.log('✅ Health Check:', health.data.status);

    // 2. Auth Login
    const auth = await axios.post(`${API}/auth/login`, {
      email: 'admin@attendance.com',
      password: 'admin123'
    });
    console.log('✅ Admin Auth:', auth.data.message, '| User:', auth.data.user.name);

    // 3. Stats
    const stats = await axios.get(`${API}/attendance/stats`);
    console.log('✅ Dashboard Stats | Total Students:', stats.data.stats.totalStudents, '| Active:', stats.data.stats.activeStudents, '| Teachers:', stats.data.stats.totalTeachers);

    // 4. Students List
    const students = await axios.get(`${API}/students`);
    console.log('✅ Student Management | Total Count:', students.data.count, '| First Student:', students.data.students[0].name);

    // 5. Register Face Embedding
    const sampleVector = Array.from({ length: 128 }, (_, i) => Number((Math.sin(i) * 0.5).toFixed(6)));
    const faceReg = await axios.post(`${API}/students/${students.data.students[0].id}/face`, {
      facePhoto: 'data:image/jpeg;base64,sampleBase64PhotoDataString',
      faceEmbedding: sampleVector
    });
    console.log('✅ Face AI Registration | Status:', faceReg.data.message, '| Embedding Vector Length:', faceReg.data.embeddingLength);

    // 6. Teachers List
    const teachers = await axios.get(`${API}/teachers`);
    console.log('✅ Teacher Management | Total Teachers:', teachers.data.count, '| Lead Teacher:', teachers.data.teachers[0].name);

    // 7. Departments
    const depts = await axios.get(`${API}/academics/departments`);
    console.log('✅ Academic Management | Departments:', depts.data.departments.map(d => d.code).join(', '));

    // 8. Subjects
    const subjs = await axios.get(`${API}/academics/subjects`);
    console.log('✅ Academic Management | Subjects:', subjs.data.subjects.map(s => s.code).join(', '));

    // 9. Reports
    const reports = await axios.get(`${API}/reports/attendance`);
    console.log('✅ Attendance Reports | Log Count:', reports.data.count, '| Overall Attendance Rate:', reports.data.summary.attendancePercentage + '%');

    console.log('\n🎉 ALL ADMIN PORTAL API ENDPOINTS VERIFIED SUCCESSFULLY!');
  } catch (err) {
    console.error('❌ Verification Error:', err.response?.data || err.message);
    process.exit(1);
  }
}

verifyAll();
