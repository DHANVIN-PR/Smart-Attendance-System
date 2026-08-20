const fs = require('fs');
const path = require('path');
const { db: firestoreDb } = require('../config/firebase');

const DATA_FILE = path.join(__dirname, 'db.json');

// Initial seed data generator helper for 128-d face embedding vector
const generateSampleEmbedding = () => {
  const vec = [];
  for (let i = 0; i < 128; i++) {
    vec.push(Number((Math.sin(i * 0.3) * 0.4 + (Math.random() * 0.2 - 0.1)).toFixed(6)));
  }
  return vec;
};

const initialData = {
  admin: {
    id: 'admin_1',
    name: 'System Administrator',
    email: 'admin@attendance.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80'
  },
  departments: [
    { id: 'dept_cs', name: 'Computer Science & Engineering', code: 'CSE', head: 'Dr. Robert Vance', studentCount: 145, subjectCount: 12 },
    { id: 'dept_ai', name: 'Artificial Intelligence & Data Science', code: 'AIDS', head: 'Dr. Sarah Connor', studentCount: 110, subjectCount: 10 },
    { id: 'dept_ee', name: 'Electrical & Electronics Engineering', code: 'EEE', head: 'Prof. Michael Faraday', studentCount: 95, subjectCount: 8 },
    { id: 'dept_it', name: 'Information Technology', code: 'IT', head: 'Dr. Alan Turing', studentCount: 120, subjectCount: 9 }
  ],
  subjects: [
    { id: 'subj_101', code: 'CS301', name: 'Data Structures & Algorithms', departmentId: 'dept_cs', credits: 4, semester: '3rd Sem', teacherId: 'teach_1' },
    { id: 'subj_102', code: 'AI401', name: 'Machine Learning Fundamentals', departmentId: 'dept_ai', credits: 4, semester: '5th Sem', teacherId: 'teach_2' },
    { id: 'subj_103', code: 'CS302', name: 'Database Management Systems', departmentId: 'dept_cs', credits: 3, semester: '3rd Sem', teacherId: 'teach_1' },
    { id: 'subj_104', code: 'IT305', name: 'Web Application Development', departmentId: 'dept_it', credits: 3, semester: '4th Sem', teacherId: 'teach_3' },
    { id: 'subj_105', code: 'EE201', name: 'Digital Electronics', departmentId: 'dept_ee', credits: 4, semester: '2nd Sem', teacherId: 'teach_4' }
  ],
  teachers: [
    {
      id: 'teach_1',
      teacherId: 'TCH-2024-01',
      name: 'Dr. Robert Vance',
      email: 'robert.vance@attendance.edu',
      phone: '+1 (555) 234-5678',
      departmentId: 'dept_cs',
      designation: 'Professor & HOD',
      status: 'Active',
      subjectIds: ['subj_101', 'subj_103'],
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80'
    },
    {
      id: 'teach_2',
      teacherId: 'TCH-2024-02',
      name: 'Dr. Sarah Connor',
      email: 'sarah.connor@attendance.edu',
      phone: '+1 (555) 345-6789',
      departmentId: 'dept_ai',
      designation: 'Associate Professor',
      status: 'Active',
      subjectIds: ['subj_102'],
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80'
    },
    {
      id: 'teach_3',
      teacherId: 'TCH-2024-03',
      name: 'Prof. David Miller',
      email: 'david.miller@attendance.edu',
      phone: '+1 (555) 456-7890',
      departmentId: 'dept_it',
      designation: 'Assistant Professor',
      status: 'Active',
      subjectIds: ['subj_104'],
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80'
    },
    {
      id: 'teach_4',
      teacherId: 'TCH-2024-04',
      name: 'Prof. Michael Faraday',
      email: 'michael.faraday@attendance.edu',
      phone: '+1 (555) 567-8901',
      departmentId: 'dept_ee',
      designation: 'Professor',
      status: 'Active',
      subjectIds: ['subj_105'],
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80'
    }
  ],
  students: [
    {
      id: 'std_101',
      rollNo: '2024-CSE-001',
      name: 'Alex Mercer',
      email: 'alex.mercer@student.edu',
      phone: '+1 (555) 901-2345',
      departmentId: 'dept_cs',
      semester: '3rd Sem',
      status: 'Active',
      faceRegistered: true,
      registeredAt: '2026-01-15T10:30:00Z',
      facePhoto: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=300&q=80',
      faceEmbedding: generateSampleEmbedding(),
      attendanceRate: 94.5
    },
    {
      id: 'std_102',
      rollNo: '2024-AIDS-012',
      name: 'Emma Watson',
      email: 'emma.watson@student.edu',
      phone: '+1 (555) 901-6789',
      departmentId: 'dept_ai',
      semester: '5th Sem',
      status: 'Active',
      faceRegistered: true,
      registeredAt: '2026-01-18T14:20:00Z',
      facePhoto: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
      faceEmbedding: generateSampleEmbedding(),
      attendanceRate: 98.2
    },
    {
      id: 'std_103',
      rollNo: '2024-CSE-045',
      name: 'James Reynolds',
      email: 'james.r@student.edu',
      phone: '+1 (555) 901-1122',
      departmentId: 'dept_cs',
      semester: '3rd Sem',
      status: 'Active',
      faceRegistered: false,
      registeredAt: null,
      facePhoto: null,
      faceEmbedding: null,
      attendanceRate: 82.0
    },
    {
      id: 'std_104',
      rollNo: '2024-IT-008',
      name: 'Sophia Chen',
      email: 'sophia.chen@student.edu',
      phone: '+1 (555) 901-3344',
      departmentId: 'dept_it',
      semester: '4th Sem',
      status: 'Active',
      faceRegistered: true,
      registeredAt: '2026-02-01T09:15:00Z',
      facePhoto: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=300&q=80',
      faceEmbedding: generateSampleEmbedding(),
      attendanceRate: 91.0
    },
    {
      id: 'std_105',
      rollNo: '2024-EEE-022',
      name: 'Lucas Vance',
      email: 'lucas.vance@student.edu',
      phone: '+1 (555) 901-5566',
      departmentId: 'dept_ee',
      semester: '2nd Sem',
      status: 'Inactive',
      faceRegistered: false,
      registeredAt: null,
      facePhoto: null,
      faceEmbedding: null,
      attendanceRate: 65.0
    }
  ],
  attendanceSessions: [
    {
      id: 'sess_901',
      subjectId: 'subj_101',
      teacherId: 'teach_1',
      date: '2026-08-19',
      time: '09:00 AM - 10:00 AM',
      presentCount: 28,
      absentCount: 3,
      lateCount: 2,
      status: 'Completed',
      recognitionMode: 'Face AI Webcam'
    },
    {
      id: 'sess_902',
      subjectId: 'subj_102',
      teacherId: 'teach_2',
      date: '2026-08-19',
      time: '10:30 AM - 11:30 AM',
      presentCount: 32,
      absentCount: 1,
      lateCount: 0,
      status: 'Completed',
      recognitionMode: 'Face AI Webcam'
    },
    {
      id: 'sess_903',
      subjectId: 'subj_104',
      teacherId: 'teach_3',
      date: '2026-08-20',
      time: '09:00 AM - 10:00 AM',
      presentCount: 25,
      absentCount: 4,
      lateCount: 1,
      status: 'Completed',
      recognitionMode: 'Face AI Camera'
    }
  ],
  attendanceLogs: [
    {
      id: 'log_1',
      sessionId: 'sess_901',
      studentId: 'std_101',
      studentName: 'Alex Mercer',
      rollNo: '2024-CSE-001',
      subjectName: 'Data Structures & Algorithms',
      subjectCode: 'CS301',
      departmentName: 'Computer Science & Engineering',
      date: '2026-08-19',
      time: '09:05 AM',
      status: 'Present',
      confidence: '98.6%'
    },
    {
      id: 'log_2',
      sessionId: 'sess_901',
      studentId: 'std_102',
      studentName: 'Emma Watson',
      rollNo: '2024-AIDS-012',
      subjectName: 'Data Structures & Algorithms',
      subjectCode: 'CS301',
      departmentName: 'Artificial Intelligence & Data Science',
      date: '2026-08-19',
      time: '09:02 AM',
      status: 'Present',
      confidence: '99.1%'
    },
    {
      id: 'log_3',
      sessionId: 'sess_901',
      studentId: 'std_103',
      studentName: 'James Reynolds',
      rollNo: '2024-CSE-045',
      subjectName: 'Data Structures & Algorithms',
      subjectCode: 'CS301',
      departmentName: 'Computer Science & Engineering',
      date: '2026-08-19',
      time: '09:25 AM',
      status: 'Late',
      confidence: 'Manual Verification'
    },
    {
      id: 'log_4',
      sessionId: 'sess_902',
      studentId: 'std_104',
      studentName: 'Sophia Chen',
      rollNo: '2024-IT-008',
      subjectName: 'Machine Learning Fundamentals',
      subjectCode: 'AI401',
      departmentName: 'Information Technology',
      date: '2026-08-19',
      time: '10:33 AM',
      status: 'Present',
      confidence: '97.4%'
    },
    {
      id: 'log_5',
      sessionId: 'sess_902',
      studentId: 'std_105',
      studentName: 'Lucas Vance',
      rollNo: '2024-EEE-022',
      subjectName: 'Machine Learning Fundamentals',
      subjectCode: 'AI401',
      departmentName: 'Electrical & Electronics Engineering',
      date: '2026-08-19',
      time: '-',
      status: 'Absent',
      confidence: '0%'
    }
  ]
};

// Store Engine Class
class StoreEngine {
  constructor() {
    this.data = initialData;
    this.initStore();
  }

  initStore() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const fileContent = fs.readFileSync(DATA_FILE, 'utf8');
        this.data = JSON.parse(fileContent);
      } else {
        this.saveStore();
      }
    } catch (err) {
      console.error('Error initializing store file:', err);
      this.data = initialData;
    }
  }

  saveStore() {
    try {
      const dir = path.dirname(DATA_FILE);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2), 'utf8');
    } catch (err) {
      console.error('Error writing store to disk:', err);
    }
  }

  // Generic Getters
  getCollection(name) {
    return this.data[name] || [];
  }

  findById(collectionName, id) {
    const col = this.getCollection(collectionName);
    return col.find(item => item.id === id);
  }

  addItem(collectionName, item) {
    if (!this.data[collectionName]) {
      this.data[collectionName] = [];
    }
    const newItem = {
      id: item.id || `${collectionName.slice(0, 4)}_${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...item
    };
    this.data[collectionName].unshift(newItem);
    this.saveStore();
    return newItem;
  }

  updateItem(collectionName, id, updates) {
    const col = this.getCollection(collectionName);
    const index = col.findIndex(item => item.id === id);
    if (index !== -1) {
      this.data[collectionName][index] = {
        ...this.data[collectionName][index],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      this.saveStore();
      return this.data[collectionName][index];
    }
    return null;
  }

  deleteItem(collectionName, id) {
    const col = this.getCollection(collectionName);
    const index = col.findIndex(item => item.id === id);
    if (index !== -1) {
      const removed = this.data[collectionName].splice(index, 1)[0];
      this.saveStore();
      return removed;
    }
    return null;
  }
}

const storeInstance = new StoreEngine();
module.exports = storeInstance;
