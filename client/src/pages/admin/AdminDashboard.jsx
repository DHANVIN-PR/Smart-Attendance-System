import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import api from '../../services/api';
import {
  GraduationCap,
  Users,
  BookOpen,
  CheckCircle2,
  TrendingUp,
  Clock,
  UserCheck,
  Building2,
  Calendar,
  Sparkles,
  ArrowUpRight,
  Eye
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentSessions, setRecentSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, sessionsRes] = await Promise.all([
        api.get('/attendance/stats'),
        api.get('/attendance/recent-sessions')
      ]);

      if (statsRes.data.success) {
        setStats(statsRes.data.stats);
      }

      if (sessionsRes.data.success) {
        setRecentSessions(sessionsRes.data.sessions);
      }
    } catch (err) {
      console.error('Failed to load dashboard statistics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
          <div style={{ textAlign: 'center', color: '#818cf8' }}>
            <Sparkles size={36} className="animate-spin" style={{ animation: 'spin 1.5s linear infinite' }} />
            <div style={{ marginTop: '1rem', fontWeight: 600 }}>Loading Dashboard Intelligence...</div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Page Title Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              Admin Dashboard Overview
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Real-time analytics, AI face-recognition logs, and institutional metrics
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={fetchDashboardData}
              className="btn-secondary"
              style={{ fontSize: '0.85rem' }}
            >
              <Clock size={16} /> Refresh Analytics
            </button>
          </div>
        </div>

        {/* 4 Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem' }}>
          {/* Total Students */}
          <div className="metric-card" style={{ '--glow-color': 'rgba(99, 102, 241, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Students</span>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.15)', border: '1px solid rgba(99, 102, 241, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <GraduationCap size={22} color="#818cf8" />
              </div>
            </div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fff' }}>
              {stats?.totalStudents || 0}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#34d399', marginTop: '0.5rem' }}>
              <TrendingUp size={14} /> <span>{stats?.faceRegisteredStudents || 0} Face-Registered</span>
            </div>
          </div>

          {/* Active Students */}
          <div className="metric-card" style={{ '--glow-color': 'rgba(16, 185, 129, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Active Students</span>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <UserCheck size={22} color="#34d399" />
              </div>
            </div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fff' }}>
              {stats?.activeStudents || 0}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#34d399', marginTop: '0.5rem' }}>
              <CheckCircle2 size={14} /> <span>Enrolled & Verified</span>
            </div>
          </div>

          {/* Total Teachers */}
          <div className="metric-card" style={{ '--glow-color': 'rgba(245, 158, 11, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Teachers</span>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(245, 158, 11, 0.15)', border: '1px solid rgba(245, 158, 11, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Users size={22} color="#fbbf24" />
              </div>
            </div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fff' }}>
              {stats?.totalTeachers || 0}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#fbbf24', marginTop: '0.5rem' }}>
              <Building2 size={14} /> <span>Faculty Members</span>
            </div>
          </div>

          {/* Total Subjects */}
          <div className="metric-card" style={{ '--glow-color': 'rgba(6, 182, 212, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Total Subjects</span>
              <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.15)', border: '1px solid rgba(6, 182, 212, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <BookOpen size={22} color="#38bdf8" />
              </div>
            </div>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: '#fff' }}>
              {stats?.totalSubjects || 0}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#38bdf8', marginTop: '0.5rem' }}>
              <ArrowUpRight size={14} /> <span>Active Curriculum</span>
            </div>
          </div>
        </div>

        {/* Charts & Statistics Section */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.5rem' }}>
          {/* Weekly Attendance Trend Chart */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff' }}>Weekly Attendance Statistics</h3>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Attendance percentage breakdown by day</p>
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#34d399' }}>
                {stats?.overallAttendanceRate}% <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>Overall</span>
              </div>
            </div>

            {/* Custom Bar Chart Visualizer */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '1rem', height: '180px', padding: '1rem 0', borderBottom: '1px solid var(--border-glass)' }}>
              {stats?.dailyStats?.map((item, idx) => (
                <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', height: '100%', justifyContent: 'flex-end' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#818cf8' }}>{item.present}%</div>
                  <div style={{
                    width: '100%',
                    maxWidth: '36px',
                    height: `${item.present}%`,
                    background: 'linear-gradient(180deg, #6366f1 0%, #4338ca 100%)',
                    borderRadius: '8px 8px 0 0',
                    transition: 'all 0.4s ease',
                    boxShadow: '0 4px 12px rgba(99, 102, 241, 0.3)'
                  }} />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>{item.day}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Department Performance List */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginBottom: '0.25rem' }}>
              Department Attendance Rates
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Average student attendance by department</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {stats?.departmentStats?.map((dept) => (
                <div key={dept.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '6px' }}>
                    <span style={{ fontWeight: 600, color: '#e2e8f0' }}>{dept.name} ({dept.code})</span>
                    <span style={{ fontWeight: 700, color: '#38bdf8' }}>{dept.averageAttendance}%</span>
                  </div>
                  <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      height: '100%',
                      width: `${dept.averageAttendance}%`,
                      background: 'var(--accent-gradient)',
                      borderRadius: '4px',
                      transition: 'width 0.6s ease'
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Attendance Sessions Table */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#fff' }}>Recent Attendance Sessions</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Live face recognition sessions conducted recently</p>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  <th style={{ padding: '12px 16px' }}>Subject</th>
                  <th style={{ padding: '12px 16px' }}>Teacher</th>
                  <th style={{ padding: '12px 16px' }}>Date & Time</th>
                  <th style={{ padding: '12px 16px' }}>Present / Total</th>
                  <th style={{ padding: '12px 16px' }}>Status</th>
                  <th style={{ padding: '12px 16px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentSessions.map((sess) => (
                  <tr key={sess.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.2s' }}>
                    <td style={{ padding: '14px 16px', fontWeight: 600, color: '#fff' }}>
                      {sess.subjectName}
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#818cf8', fontWeight: 500 }}>{sess.subjectCode}</span>
                    </td>
                    <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>{sess.teacherName}</td>
                    <td style={{ padding: '14px 16px', color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={14} color="#64748b" /> {sess.date}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{sess.time}</div>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span style={{ color: '#34d399', fontWeight: 700 }}>{sess.presentCount} Present</span>
                      <span style={{ fontSize: '0.75rem', color: '#fb7185', marginLeft: '6px' }}>({sess.absentCount} Absent)</span>
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span className="badge badge-active">{sess.status}</span>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <button
                        onClick={() => setSelectedSession(sess)}
                        className="btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                      >
                        <Eye size={14} /> View Log
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* View Session Modal */}
        {selectedSession && (
          <div className="modal-overlay" onClick={() => setSelectedSession(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ padding: '2rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
                Session Log: {selectedSession.subjectName}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                Conducting Faculty: {selectedSession.teacherName} | Mode: {selectedSession.recognitionMode}
              </p>

              <div style={{ background: 'rgba(15, 23, 42, 0.8)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', textAlign: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Present</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#34d399' }}>{selectedSession.presentCount}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Late</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fbbf24' }}>{selectedSession.lateCount}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Absent</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fb7185' }}>{selectedSession.absentCount}</div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button onClick={() => setSelectedSession(null)} className="btn-secondary">
                  Close Details
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
