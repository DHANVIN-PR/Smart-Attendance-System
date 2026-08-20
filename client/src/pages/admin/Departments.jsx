import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import api from '../../services/api';
import {
  BookOpen,
  Building2,
  Plus,
  Edit2,
  Trash2,
  UserCheck,
  RefreshCw,
  Users,
  GraduationCap,
  ArrowRight,
  Sparkles,
  CheckCircle2
} from 'lucide-react';

const Departments = () => {
  const [activeTab, setActiveTab] = useState('departments'); // 'departments' | 'subjects' | 'assignment'
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [showSubjModal, setShowSubjModal] = useState(false);
  const [currentDept, setCurrentDept] = useState(null);
  const [currentSubj, setCurrentSubj] = useState(null);

  // Form states
  const [deptForm, setDeptForm] = useState({ name: '', code: '', head: '' });
  const [subjForm, setSubjForm] = useState({ name: '', code: '', departmentId: '', credits: 3, semester: '1st Sem', teacherId: '' });

  // Subject-Teacher assignment matrix state
  const [selectedSubjId, setSelectedSubjId] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');

  useEffect(() => {
    fetchAcademicData();
  }, []);

  const fetchAcademicData = async () => {
    try {
      setLoading(true);
      const [deptRes, subjRes, teachRes] = await Promise.all([
        api.get('/academics/departments'),
        api.get('/academics/subjects'),
        api.get('/teachers')
      ]);

      if (deptRes.data.success) setDepartments(deptRes.data.departments);
      if (subjRes.data.success) setSubjects(subjRes.data.subjects);
      if (teachRes.data.success) setTeachers(teachRes.data.teachers);
    } catch (err) {
      console.error('Error fetching academic data:', err);
    } finally {
      setLoading(false);
    }
  };

  // --- Department Handlers ---
  const handleSaveDepartment = async (e) => {
    e.preventDefault();
    try {
      if (currentDept) {
        await api.put(`/academics/departments/${currentDept.id}`, deptForm);
      } else {
        await api.post('/academics/departments', deptForm);
      }
      setShowDeptModal(false);
      fetchAcademicData();
    } catch (err) {
      alert('Failed to save department');
    }
  };

  const handleDeleteDept = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return;
    try {
      await api.delete(`/academics/departments/${id}`);
      fetchAcademicData();
    } catch (err) {
      alert('Failed to delete department');
    }
  };

  // --- Subject Handlers ---
  const handleSaveSubject = async (e) => {
    e.preventDefault();
    try {
      if (currentSubj) {
        await api.put(`/academics/subjects/${currentSubj.id}`, subjForm);
      } else {
        await api.post('/academics/subjects', subjForm);
      }
      setShowSubjModal(false);
      fetchAcademicData();
    } catch (err) {
      alert('Failed to save subject');
    }
  };

  const handleDeleteSubj = async (id) => {
    if (!window.confirm('Are you sure you want to delete this subject?')) return;
    try {
      await api.delete(`/academics/subjects/${id}`);
      fetchAcademicData();
    } catch (err) {
      alert('Failed to delete subject');
    }
  };

  // --- Subject-Teacher Assigner Handler ---
  const handleAssignSubject = async (e) => {
    e.preventDefault();
    if (!selectedSubjId || !selectedTeacherId) {
      alert('Please select both a subject and a teacher.');
      return;
    }

    try {
      const res = await api.post('/academics/assign-subject', {
        subjectId: selectedSubjId,
        teacherId: selectedTeacherId
      });

      if (res.data.success) {
        alert('Subject successfully assigned to teacher!');
        fetchAcademicData();
      }
    } catch (err) {
      alert('Failed to assign subject.');
    }
  };

  return (
    <AdminLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              Academic Management
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Configure institutional departments, course subjects, and faculty teaching assignments
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '8px' }}>
          <button
            onClick={() => setActiveTab('departments')}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === 'departments' ? 'var(--accent-gradient)' : 'transparent',
              color: activeTab === 'departments' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Building2 size={16} /> Departments ({departments.length})
          </button>

          <button
            onClick={() => setActiveTab('subjects')}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === 'subjects' ? 'var(--accent-gradient)' : 'transparent',
              color: activeTab === 'subjects' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <BookOpen size={16} /> Course Subjects ({subjects.length})
          </button>

          <button
            onClick={() => setActiveTab('assignment')}
            style={{
              padding: '10px 18px',
              borderRadius: '10px',
              border: 'none',
              background: activeTab === 'assignment' ? 'var(--accent-gradient)' : 'transparent',
              color: activeTab === 'assignment' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <UserCheck size={16} /> Teacher Subject Assigner
          </button>
        </div>

        {/* --- TAB 1: DEPARTMENTS --- */}
        {activeTab === 'departments' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setCurrentDept(null);
                  setDeptForm({ name: '', code: '', head: '' });
                  setShowDeptModal(true);
                }}
                className="btn-primary"
              >
                <Plus size={18} /> Add Department
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
              {departments.map((dept) => (
                <div key={dept.id} className="glass-panel" style={{ padding: '1.5rem', position: 'relative' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#818cf8', background: 'rgba(99, 102, 241, 0.15)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.3)' }}>
                      CODE: {dept.code}
                    </span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={() => { setCurrentDept(dept); setDeptForm({ name: dept.name, code: dept.code, head: dept.head }); setShowDeptModal(true); }} style={{ padding: '6px', background: 'rgba(255,255,255,0.06)', border: 'none', borderRadius: '6px', color: '#94a3b8', cursor: 'pointer' }}>
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => handleDeleteDept(dept.id)} style={{ padding: '6px', background: 'rgba(244,63,94,0.1)', border: 'none', borderRadius: '6px', color: '#fb7185', cursor: 'pointer' }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
                    {dept.name}
                  </h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                    HOD: <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{dept.head}</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border-glass)', paddingTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><GraduationCap size={14} /> {dept.studentCount} Students</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><BookOpen size={14} /> {dept.subjectCount} Subjects</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- TAB 2: SUBJECTS --- */}
        {activeTab === 'subjects' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setCurrentSubj(null);
                  setSubjForm({ name: '', code: '', departmentId: departments[0]?.id || '', credits: 3, semester: '1st Sem', teacherId: '' });
                  setShowSubjModal(true);
                }}
                className="btn-primary"
              >
                <Plus size={18} /> Add Subject
              </button>
            </div>

            <div className="glass-panel" style={{ padding: '1.25rem' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left' }}>
                    <th style={{ padding: '12px' }}>Subject Code</th>
                    <th style={{ padding: '12px' }}>Subject Name</th>
                    <th style={{ padding: '12px' }}>Department</th>
                    <th style={{ padding: '12px' }}>Semester / Credits</th>
                    <th style={{ padding: '12px' }}>Assigned Faculty</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((subj) => (
                    <tr key={subj.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '14px', fontWeight: 700, color: '#38bdf8' }}>{subj.code}</td>
                      <td style={{ padding: '14px', fontWeight: 600, color: '#fff' }}>{subj.name}</td>
                      <td style={{ padding: '14px', color: 'var(--text-muted)' }}>{subj.departmentName}</td>
                      <td style={{ padding: '14px', color: 'var(--text-muted)' }}>{subj.semester} ({subj.credits} Credits)</td>
                      <td style={{ padding: '14px' }}>
                        <span style={{ color: subj.teacherName !== 'Unassigned Teacher' ? '#34d399' : 'var(--text-dim)', fontWeight: 600 }}>
                          {subj.teacherName}
                        </span>
                      </td>
                      <td style={{ padding: '14px', textAlign: 'right' }}>
                        <button onClick={() => handleDeleteSubj(subj.id)} style={{ padding: '6px', background: 'rgba(244,63,94,0.1)', border: 'none', borderRadius: '6px', color: '#fb7185', cursor: 'pointer' }}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- TAB 3: SUBJECT-TEACHER ASSIGNER --- */}
        {activeTab === 'assignment' && (
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '640px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <UserCheck color="#818cf8" /> Assign Subject to Teacher
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
              Select a curriculum subject and assign an official faculty instructor to lead attendance sessions.
            </p>

            <form onSubmit={handleAssignSubject} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Select Course Subject
                </label>
                <select
                  value={selectedSubjId}
                  onChange={(e) => setSelectedSubjId(e.target.value)}
                  className="select-field"
                  required
                >
                  <option value="">-- Choose a Subject --</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      [{s.code}] {s.name} ({s.departmentName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Select Faculty Teacher
                </label>
                <select
                  value={selectedTeacherId}
                  onChange={(e) => setSelectedTeacherId(e.target.value)}
                  className="select-field"
                  required
                >
                  <option value="">-- Choose a Teacher --</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.teacherId} - {t.departmentName})
                    </option>
                  ))}
                </select>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem', height: '44px' }}>
                <CheckCircle2 size={18} /> Confirm Subject Assignment
              </button>
            </form>
          </div>
        )}

        {/* Modal: Department Add/Edit */}
        {showDeptModal && (
          <div className="modal-overlay" onClick={() => setShowDeptModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>
                {currentDept ? 'Edit Department' : 'Add New Department'}
              </h3>
              <form onSubmit={handleSaveDepartment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Department Name</label>
                  <input type="text" required value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="input-field" placeholder="e.g. Data Science" />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Department Code</label>
                  <input type="text" required value={deptForm.code} onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value })} className="input-field" placeholder="DS" />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Head of Department (HOD)</label>
                  <input type="text" value={deptForm.head} onChange={(e) => setDeptForm({ ...deptForm, head: e.target.value })} className="input-field" placeholder="Dr. Jane Smith" />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setShowDeptModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Save Department</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Subject Add/Edit */}
        {showSubjModal && (
          <div className="modal-overlay" onClick={() => setShowSubjModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>
                Add New Subject
              </h3>
              <form onSubmit={handleSaveSubject} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Subject Name</label>
                    <input type="text" required value={subjForm.name} onChange={(e) => setSubjForm({ ...subjForm, name: e.target.value })} className="input-field" placeholder="Data Structures" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Subject Code</label>
                    <input type="text" required value={subjForm.code} onChange={(e) => setSubjForm({ ...subjForm, code: e.target.value })} className="input-field" placeholder="CS301" />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Department</label>
                    <select value={subjForm.departmentId} onChange={(e) => setSubjForm({ ...subjForm, departmentId: e.target.value })} className="select-field">
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Credits</label>
                    <input type="number" min="1" max="6" value={subjForm.credits} onChange={(e) => setSubjForm({ ...subjForm, credits: e.target.value })} className="input-field" />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setShowSubjModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Save Subject</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Departments;
