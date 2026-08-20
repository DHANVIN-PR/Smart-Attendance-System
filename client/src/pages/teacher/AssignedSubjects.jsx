import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TeacherLayout from '../../components/layout/TeacherLayout';
import api from '../../services/api';
import {
  BookOpen,
  Users,
  Video,
  Search,
  CheckCircle2,
  RefreshCw,
  GraduationCap
} from 'lucide-react';

const AssignedSubjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      const res = await api.get('/teachers/me/subjects');
      if (res.data.success) {
        setSubjects(res.data.subjects);
      }
    } catch (err) {
      console.error('Error fetching subjects:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TeacherLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              Assigned Subjects & Rosters
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Curriculum courses assigned to your faculty profile and enrolled student lists
            </p>
          </div>
        </div>

        {/* Subjects List */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#34d399' }}>
            <RefreshCw size={24} className="animate-spin" /> Loading assigned subjects...
          </div>
        ) : subjects.length === 0 ? (
          <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            No subjects currently assigned. Please contact the administrator.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {subjects.map((subj) => (
              <div key={subj.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#34d399', background: 'rgba(16, 185, 129, 0.15)', padding: '4px 12px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                      CODE: {subj.code}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{subj.credits} Credits</span>
                  </div>

                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
                    {subj.name}
                  </h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                    Department: <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{subj.departmentName}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                    Semester: {subj.semester}
                  </div>
                </div>

                {/* Enrolled Students Overview */}
                <div style={{ background: 'rgba(15, 23, 42, 0.8)', padding: '1rem', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Users size={16} /> Enrolled Students</span>
                    <span style={{ fontWeight: 700, color: '#fff' }}>{subj.enrolledCount} Students</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button onClick={() => setSelectedSubject(subj)} className="btn-secondary" style={{ flex: 1, fontSize: '0.85rem' }}>
                    <GraduationCap size={16} /> View Roster
                  </button>
                  <button onClick={() => navigate(`/teacher/live?subjectId=${subj.id}`)} className="btn-primary" style={{ flex: 1, fontSize: '0.85rem' }}>
                    <Video size={16} /> Live Session
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Student Roster Modal */}
        {selectedSubject && (
          <div className="modal-overlay" onClick={() => setSelectedSubject(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem', maxWidth: '640px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>
                    Roster: {selectedSubject.name}
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: '#34d399', fontWeight: 600 }}>[{selectedSubject.code}] {selectedSubject.departmentName}</span>
                </div>
                <button onClick={() => setSelectedSubject(null)} className="btn-secondary">Close</button>
              </div>

              <div style={{ overflowY: 'auto', maxHeight: '360px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-dim)', textAlign: 'left', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                      <th style={{ padding: '10px' }}>Roll No</th>
                      <th style={{ padding: '10px' }}>Student Name</th>
                      <th style={{ padding: '10px' }}>AI Face Embedding</th>
                      <th style={{ padding: '10px', textAlign: 'right' }}>Attendance Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedSubject.roster && selectedSubject.roster.map((st) => (
                      <tr key={st.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '12px', fontWeight: 600, color: '#818cf8' }}>{st.rollNo}</td>
                        <td style={{ padding: '12px', fontWeight: 600, color: '#fff' }}>{st.name}</td>
                        <td style={{ padding: '12px' }}>
                          {st.faceRegistered ? (
                            <span className="badge badge-registered">Registered</span>
                          ) : (
                            <span className="badge badge-pending">Unregistered</span>
                          )}
                        </td>
                        <td style={{ padding: '12px', textAlign: 'right', fontWeight: 700, color: '#34d399' }}>
                          {st.attendanceRate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </TeacherLayout>
  );
};

export default AssignedSubjects;
