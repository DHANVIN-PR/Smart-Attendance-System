import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TeacherLayout from '../../components/layout/TeacherLayout';
import api from '../../services/api';
import {
  BookOpen,
  Video,
  Users,
  CheckCircle2,
  Clock,
  TrendingUp,
  Sparkles,
  ArrowRight,
  GraduationCap
} from 'lucide-react';

const TeacherDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/teachers/me/dashboard');
      if (res.data.success) {
        setDashboardData(res.data);
      }
    } catch (err) {
      console.error('Error fetching teacher dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <TeacherLayout>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
          <div style={{ textAlign: 'center', color: '#34d399' }}>
            <Sparkles size={36} className="animate-spin" />
            <div style={{ marginTop: '1rem', fontWeight: 600 }}>Loading Faculty Dashboard...</div>
          </div>
        </div>
      </TeacherLayout>
    );
  }

  const { teacher, stats, assignedSubjects, recentSessions } = dashboardData || {};

  return (
    <TeacherLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Welcome Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              Welcome, {teacher?.name || 'Faculty Instructor'}
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              {teacher?.designation || 'Professor'} | Department of {teacher?.departmentId || 'Engineering'}
            </p>
          </div>

          <button onClick={() => navigate('/teacher/live')} className="btn-primary" style={{ padding: '12px 24px' }}>
            <Video size={18} /> Start Live Attendance Session
          </button>
        </div>

        {/* Attendance Overview Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          <div className="metric-card" style={{ '--glow-color': 'rgba(16, 185, 129, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Assigned Subjects</span>
              <BookOpen size={22} color="#34d399" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
              {stats?.totalSubjects || 0}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#34d399', marginTop: '0.5rem' }}>Active Courses</div>
          </div>

          <div className="metric-card" style={{ '--glow-color': 'rgba(99, 102, 241, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Classes Conducted</span>
              <Clock size={22} color="#818cf8" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
              {stats?.totalClassesConducted || 0}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#818cf8', marginTop: '0.5rem' }}>Completed Sessions</div>
          </div>

          <div className="metric-card" style={{ '--glow-color': 'rgba(245, 158, 11, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Enrolled Students</span>
              <GraduationCap size={22} color="#fbbf24" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
              {stats?.totalEnrolledStudents || 0}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#fbbf24', marginTop: '0.5rem' }}>Across Roster</div>
          </div>

          <div className="metric-card" style={{ '--glow-color': 'rgba(6, 182, 212, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Avg Attendance Rate</span>
              <TrendingUp size={22} color="#38bdf8" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: '#fff' }}>
              {stats?.averageAttendanceRate || 92.4}%
            </div>
            <div style={{ fontSize: '0.75rem', color: '#38bdf8', marginTop: '0.5rem' }}>Class Participation</div>
          </div>
        </div>

        {/* Assigned Subjects Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>Your Assigned Subjects</h2>
            <button onClick={() => navigate('/teacher/subjects')} className="btn-secondary" style={{ fontSize: '0.8rem' }}>
              View Full Rosters <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
            {assignedSubjects?.map((subj) => (
              <div key={subj.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#34d399', background: 'rgba(16, 185, 129, 0.15)', padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                      {subj.code}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{subj.semester}</span>
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
                    {subj.name}
                  </h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Department: <span style={{ color: '#e2e8f0' }}>{subj.departmentName}</span>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Users size={14} /> {subj.enrolledCount} Enrolled Students
                  </span>

                  <button
                    onClick={() => navigate(`/teacher/live?subjectId=${subj.id}`)}
                    className="btn-primary"
                    style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                  >
                    <Video size={14} /> Take Attendance
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Attendance Sessions */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1.25rem' }}>
            Recent Classes & Sessions
          </h2>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left' }}>
                  <th style={{ padding: '12px 14px' }}>Subject</th>
                  <th style={{ padding: '12px 14px' }}>Date & Time</th>
                  <th style={{ padding: '12px 14px' }}>Mode</th>
                  <th style={{ padding: '12px 14px' }}>Present / Absent</th>
                  <th style={{ padding: '12px 14px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentSessions?.map((sess) => (
                  <tr key={sess.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '14px', fontWeight: 600, color: '#fff' }}>
                      {sess.subjectName}
                    </td>
                    <td style={{ padding: '14px', color: 'var(--text-muted)' }}>
                      {sess.date} ({sess.time})
                    </td>
                    <td style={{ padding: '14px', color: '#818cf8', fontWeight: 500 }}>
                      {sess.recognitionMode}
                    </td>
                    <td style={{ padding: '14px' }}>
                      <span style={{ color: '#34d399', fontWeight: 700 }}>{sess.presentCount} Present</span>
                      <span style={{ color: '#fb7185', fontSize: '0.75rem', marginLeft: '6px' }}>({sess.absentCount} Absent)</span>
                    </td>
                    <td style={{ padding: '14px' }}>
                      <span className="badge badge-active">{sess.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </TeacherLayout>
  );
};

export default TeacherDashboard;
