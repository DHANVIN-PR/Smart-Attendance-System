import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import api from '../../services/api';
import {
  Users,
  Plus,
  Search,
  BookOpen,
  Mail,
  Phone,
  Edit2,
  Trash2,
  Eye,
  RefreshCw,
  Building2,
  CheckCircle2
} from 'lucide-react';

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [allSubjects, setAllSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [currentTeacher, setCurrentTeacher] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    teacherId: '',
    email: '',
    phone: '',
    departmentId: '',
    designation: 'Assistant Professor',
    subjectIds: []
  });

  useEffect(() => {
    fetchInitialData();
  }, [search, selectedDept]);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [deptRes, subjRes, teachRes] = await Promise.all([
        api.get('/academics/departments'),
        api.get('/academics/subjects'),
        api.get('/teachers', { params: { search, departmentId: selectedDept } })
      ]);

      if (deptRes.data.success) setDepartments(deptRes.data.departments);
      if (subjRes.data.success) setAllSubjects(subjRes.data.subjects);
      if (teachRes.data.success) setTeachers(teachRes.data.teachers);
    } catch (err) {
      console.error('Error fetching teachers data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/teachers', formData);
      if (res.data.success) {
        setShowAddModal(false);
        resetForm();
        fetchInitialData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add teacher');
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!currentTeacher) return;
    try {
      const res = await api.put(`/teachers/${currentTeacher.id}`, formData);
      if (res.data.success) {
        setShowEditModal(false);
        setCurrentTeacher(null);
        resetForm();
        fetchInitialData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update teacher');
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const res = await api.patch(`/teachers/${id}/status`);
      if (res.data.success) {
        fetchInitialData();
      }
    } catch (err) {
      alert('Failed to toggle status');
    }
  };

  const handleDeleteTeacher = async (id) => {
    if (!window.confirm('Are you sure you want to delete this teacher?')) return;
    try {
      const res = await api.delete(`/teachers/${id}`);
      if (res.data.success) {
        fetchInitialData();
      }
    } catch (err) {
      alert('Failed to delete teacher');
    }
  };

  const openEditModal = (teacher) => {
    setCurrentTeacher(teacher);
    setFormData({
      name: teacher.name,
      teacherId: teacher.teacherId,
      email: teacher.email,
      phone: teacher.phone || '',
      departmentId: teacher.departmentId,
      designation: teacher.designation || 'Assistant Professor',
      subjectIds: teacher.subjectIds || []
    });
    setShowEditModal(true);
  };

  const openViewModal = (teacher) => {
    setCurrentTeacher(teacher);
    setShowViewModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      teacherId: '',
      email: '',
      phone: '',
      departmentId: departments[0]?.id || '',
      designation: 'Assistant Professor',
      subjectIds: []
    });
  };

  return (
    <AdminLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              Teacher Management
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Manage faculty profiles, department affiliations, and subject assignments
            </p>
          </div>

          <button onClick={() => { resetForm(); setShowAddModal(true); }} className="btn-primary">
            <Plus size={18} /> Add New Teacher
          </button>
        </div>

        {/* Filters */}
        <div className="glass-panel" style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '240px', position: 'relative' }}>
            <Search size={18} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search by teacher name, ID, or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '38px' }}
            />
          </div>

          <div style={{ width: '220px' }}>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="select-field"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Teachers List */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#818cf8' }}>
              <RefreshCw size={24} className="animate-spin" /> Loading faculty list...
            </div>
          ) : teachers.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No teachers found.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left' }}>
                    <th style={{ padding: '12px 14px' }}>Faculty Member</th>
                    <th style={{ padding: '12px 14px' }}>Teacher ID</th>
                    <th style={{ padding: '12px 14px' }}>Department</th>
                    <th style={{ padding: '12px 14px' }}>Assigned Subjects</th>
                    <th style={{ padding: '12px 14px' }}>Status</th>
                    <th style={{ padding: '12px 14px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((teacher) => (
                    <tr key={teacher.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={teacher.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80'}
                            alt={teacher.name}
                            style={{ width: '42px', height: '42px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--border-glass)' }}
                          />
                          <div>
                            <div style={{ fontWeight: 600, color: '#fff' }}>{teacher.name}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{teacher.designation}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '14px', fontWeight: 600, color: '#fbbf24' }}>{teacher.teacherId}</td>
                      <td style={{ padding: '14px', color: 'var(--text-muted)' }}>{teacher.departmentName}</td>
                      <td style={{ padding: '14px' }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                          {teacher.assignedSubjects && teacher.assignedSubjects.length > 0 ? (
                            teacher.assignedSubjects.map(s => (
                              <span key={s.id} style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', padding: '2px 8px', borderRadius: '6px', fontSize: '0.75rem', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                                {s.code}
                              </span>
                            ))
                          ) : (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>None</span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '14px' }}>
                        <button onClick={() => handleToggleStatus(teacher.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                          {teacher.status === 'Active' ? (
                            <span className="badge badge-active">Active</span>
                          ) : (
                            <span className="badge badge-inactive">Inactive</span>
                          )}
                        </button>
                      </td>
                      <td style={{ padding: '14px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                          <button onClick={() => openViewModal(teacher)} title="View Profile" style={{ padding: '6px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-glass)', borderRadius: '8px', color: '#94a3b8', cursor: 'pointer' }}>
                            <Eye size={15} />
                          </button>
                          <button onClick={() => openEditModal(teacher)} title="Edit Teacher" style={{ padding: '6px', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border-glass)', borderRadius: '8px', color: '#94a3b8', cursor: 'pointer' }}>
                            <Edit2 size={15} />
                          </button>
                          <button onClick={() => handleDeleteTeacher(teacher.id)} title="Delete Teacher" style={{ padding: '6px', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.2)', borderRadius: '8px', color: '#fb7185', cursor: 'pointer' }}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Add Teacher Modal */}
        {showAddModal && (
          <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1.25rem' }}>
                Add New Faculty Member
              </h3>
              <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Full Name</label>
                    <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="input-field" placeholder="Dr. Jane Smith" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Teacher ID Code</label>
                    <input type="text" required value={formData.teacherId} onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })} className="input-field" placeholder="TCH-2026-09" />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Official Email</label>
                    <input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="input-field" placeholder="jane.smith@attendance.edu" />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Phone Number</label>
                    <input type="text" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="input-field" placeholder="+1 (555) 000-0000" />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Department</label>
                    <select value={formData.departmentId} onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })} className="select-field">
                      {departments.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Designation</label>
                    <input type="text" value={formData.designation} onChange={(e) => setFormData({ ...formData, designation: e.target.value })} className="input-field" placeholder="e.g. Professor" />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '1rem' }}>
                  <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary">Cancel</button>
                  <button type="submit" className="btn-primary">Save Teacher</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* View Teacher Modal */}
        {showViewModal && currentTeacher && (
          <div className="modal-overlay" onClick={() => setShowViewModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem' }}>
                <img
                  src={currentTeacher.avatar || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=250&q=80'}
                  alt={currentTeacher.name}
                  style={{ width: '70px', height: '70px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fbbf24' }}
                />
                <div>
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#fff' }}>{currentTeacher.name}</h3>
                  <div style={{ fontSize: '0.85rem', color: '#fbbf24', fontWeight: 600 }}>{currentTeacher.teacherId}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{currentTeacher.email}</div>
                </div>
              </div>

              <div style={{ background: 'rgba(15, 23, 42, 0.8)', padding: '1.25rem', borderRadius: '14px', marginBottom: '1.5rem' }}>
                <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>Assigned Subjects</h4>
                {currentTeacher.assignedSubjects && currentTeacher.assignedSubjects.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {currentTeacher.assignedSubjects.map(s => (
                      <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', background: 'rgba(255,255,255,0.04)', padding: '8px 12px', borderRadius: '8px' }}>
                        <span style={{ fontWeight: 600, color: '#fff' }}>{s.name}</span>
                        <span style={{ color: '#818cf8', fontWeight: 600 }}>{s.code}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>No subjects assigned yet.</div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={() => setShowViewModal(false)} className="btn-secondary">Close Profile</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Teachers;
