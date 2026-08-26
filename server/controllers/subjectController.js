const store = require('../data/store');

// --- DEPARTMENTS ---
exports.getDepartments = (_req, res) => {
  try {
    const departments = store.getCollection('departments');
    const students = store.getCollection('students');
    const subjects = store.getCollection('subjects');

    const result = departments.map(d => ({
      ...d,
      studentCount: students.filter(s => s.departmentId === d.id).length,
      subjectCount: subjects.filter(s => s.departmentId === d.id).length
    }));

    return res.json({ success: true, departments: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.addDepartment = (req, res) => {
  try {
    const { name, code, head } = req.body;
    if (!name || !code) {
      return res.status(400).json({ success: false, message: 'Department Name and Code are required.' });
    }

    const newDept = store.addItem('departments', {
      name,
      code: code.toUpperCase(),
      head: head || 'To Be Appointed',
      studentCount: 0,
      subjectCount: 0
    });

    return res.status(201).json({ success: true, message: 'Department added', department: newDept });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateDepartment = (req, res) => {
  try {
    const { id } = req.params;
    const updated = store.updateItem('departments', id, req.body);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }
    return res.json({ success: true, message: 'Department updated', department: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteDepartment = (req, res) => {
  try {
    const { id } = req.params;
    const deleted = store.deleteItem('departments', id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Department not found' });
    }
    return res.json({ success: true, message: 'Department deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};


// --- SUBJECTS ---
exports.getSubjects = (req, res) => {
  try {
    const { search, departmentId, teacherId, studentId } = req.query;
    let subjects = store.getCollection('subjects');
    const departments = store.getCollection('departments');
    const teachers = store.getCollection('teachers');
    const students = store.getCollection('students');

    // Role-based scoping if req.user is set
    if (req.user) {
      if (req.user.role === 'teacher') {
        const teacher = teachers.find(t => t.uid === req.user.uid || t.id === req.user.id);
        const tId = teacher ? teacher.id : req.user.id;
        subjects = subjects.filter(s => s.teacherId === tId || (teacher && teacher.subjectIds && teacher.subjectIds.includes(s.id)));
      } else if (req.user.role === 'student') {
        const student = students.find(st => st.uid === req.user.uid || st.id === req.user.id);
        const sId = student ? student.id : req.user.id;
        subjects = subjects.filter(s => (s.studentIds && s.studentIds.includes(sId)) || (student && student.subjectIds && student.subjectIds.includes(s.id)));
      }
    }

    subjects = subjects.map(s => {
      const dept = departments.find(d => d.id === s.departmentId);
      const teacher = teachers.find(t => t.id === s.teacherId || (t.subjectIds && t.subjectIds.includes(s.id)));
      const assignedStudentObjects = (s.studentIds || []).map(stdId => students.find(st => st.id === stdId || st.uid === stdId)).filter(Boolean);

      return {
        ...s,
        departmentName: dept ? dept.name : 'Unassigned',
        departmentCode: dept ? dept.code : 'N/A',
        teacherName: teacher ? teacher.name : 'Unassigned Teacher',
        teacherId: teacher ? teacher.id : null,
        studentCount: assignedStudentObjects.length,
        roster: assignedStudentObjects
      };
    });

    if (search) {
      const q = search.toLowerCase();
      subjects = subjects.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q)
      );
    }

    if (departmentId && departmentId !== 'all') {
      subjects = subjects.filter(s => s.departmentId === departmentId);
    }

    if (teacherId) {
      subjects = subjects.filter(s => s.teacherId === teacherId);
    }

    if (studentId) {
      subjects = subjects.filter(s => s.studentIds && s.studentIds.includes(studentId));
    }

    return res.json({ success: true, count: subjects.length, subjects });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.addSubject = (req, res) => {
  try {
    const { name, code, departmentId, credits, semester, teacherId, studentIds } = req.body;
    if (!name || !code || !departmentId) {
      return res.status(400).json({ success: false, message: 'Subject Name, Code, and Department are required.' });
    }

    const newSubj = store.addItem('subjects', {
      name,
      code: code.toUpperCase(),
      departmentId,
      credits: Number(credits) || 3,
      semester: semester || '1st Sem',
      teacherId: teacherId || null,
      studentIds: Array.isArray(studentIds) ? studentIds : []
    });

    if (teacherId) {
      const teacher = store.findById('teachers', teacherId);
      if (teacher) {
        const existingSubjectIds = teacher.subjectIds || [];
        if (!existingSubjectIds.includes(newSubj.id)) {
          store.updateItem('teachers', teacherId, { subjectIds: [...existingSubjectIds, newSubj.id] });
        }
      }
    }

    return res.status(201).json({ success: true, message: 'Subject added', subject: newSubj });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateSubject = (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const updated = store.updateItem('subjects', id, updates);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }

    if (updates.teacherId) {
      const teacher = store.findById('teachers', updates.teacherId);
      if (teacher) {
        const existingSubjectIds = teacher.subjectIds || [];
        if (!existingSubjectIds.includes(id)) {
          store.updateItem('teachers', updates.teacherId, { subjectIds: [...existingSubjectIds, id] });
        }
      }
    }

    return res.json({ success: true, message: 'Subject updated', subject: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.deleteSubject = (req, res) => {
  try {
    const { id } = req.params;
    const deleted = store.deleteItem('subjects', id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }
    return res.json({ success: true, message: 'Subject deleted' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Assign subject to teacher
exports.assignSubjectToTeacher = (req, res) => {
  try {
    const { subjectId, teacherId } = req.body;

    if (!subjectId || !teacherId) {
      return res.status(400).json({ success: false, message: 'Both subjectId and teacherId are required.' });
    }

    const subject = store.findById('subjects', subjectId);
    const teacher = store.findById('teachers', teacherId);

    if (!subject || !teacher) {
      return res.status(404).json({ success: false, message: 'Subject or Teacher not found' });
    }

    // Update subject teacher link
    store.updateItem('subjects', subjectId, { teacherId });

    // Update teacher assigned subjects list
    const currentSubjectIds = teacher.subjectIds || [];
    if (!currentSubjectIds.includes(subjectId)) {
      store.updateItem('teachers', teacherId, { subjectIds: [...currentSubjectIds, subjectId] });
    }

    return res.json({
      success: true,
      message: `Assigned subject ${subject.name} to teacher ${teacher.name}`
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// Assign students to subject
exports.assignStudentsToSubject = (req, res) => {
  try {
    const { subjectId, studentIds } = req.body;

    if (!subjectId || !Array.isArray(studentIds)) {
      return res.status(400).json({ success: false, message: 'subjectId and array of studentIds are required.' });
    }

    const subject = store.findById('subjects', subjectId);
    if (!subject) {
      return res.status(404).json({ success: false, message: 'Subject not found' });
    }

    // Update subject's assigned studentIds
    const updatedSubj = store.updateItem('subjects', subjectId, { studentIds });

    // Also sync subjectIds array on each student
    const allStudents = store.getCollection('students');
    allStudents.forEach(st => {
      let stSubjIds = st.subjectIds || [];
      if (studentIds.includes(st.id) || studentIds.includes(st.uid)) {
        if (!stSubjIds.includes(subjectId)) {
          stSubjIds.push(subjectId);
          store.updateItem('students', st.id, { subjectIds: stSubjIds });
        }
      } else {
        if (stSubjIds.includes(subjectId)) {
          stSubjIds = stSubjIds.filter(id => id !== subjectId);
          store.updateItem('students', st.id, { subjectIds: stSubjIds });
        }
      }
    });

    return res.json({
      success: true,
      message: `Assigned ${studentIds.length} students to subject ${subject.name}`,
      subject: updatedSubj
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

