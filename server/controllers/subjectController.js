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
    const { search, departmentId } = req.query;
    let subjects = store.getCollection('subjects');
    const departments = store.getCollection('departments');
    const teachers = store.getCollection('teachers');

    subjects = subjects.map(s => {
      const dept = departments.find(d => d.id === s.departmentId);
      const teacher = teachers.find(t => t.id === s.teacherId || (t.subjectIds && t.subjectIds.includes(s.id)));
      return {
        ...s,
        departmentName: dept ? dept.name : 'Unassigned',
        departmentCode: dept ? dept.code : 'N/A',
        teacherName: teacher ? teacher.name : 'Unassigned Teacher',
        teacherId: teacher ? teacher.id : null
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

    return res.json({ success: true, count: subjects.length, subjects });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

exports.addSubject = (req, res) => {
  try {
    const { name, code, departmentId, credits, semester, teacherId } = req.body;
    if (!name || !code || !departmentId) {
      return res.status(400).json({ success: false, message: 'Subject Name, Code, and Department are required.' });
    }

    const newSubj = store.addItem('subjects', {
      name,
      code: code.toUpperCase(),
      departmentId,
      credits: Number(credits) || 3,
      semester: semester || '1st Sem',
      teacherId: teacherId || null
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
