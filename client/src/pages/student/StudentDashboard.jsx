import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '../../components/layout/StudentLayout';
import api from '../../services/api';
import {
  GraduationCap,
  CheckCircle2,
  XCircle,
  Clock,
  BookOpen,
  ScanFace,
  TrendingUp,
  Sparkles,
  ArrowRight,
  ShieldCheck
} from 'lucide-react';

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const res = await api.get('/students/me/dashboard');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Error fetching student dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <StudentLayout>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
          <div style={{ textAlign: 'center', color: '#38bdf8' }}>
            <Sparkles size={36} className="animate-spin" />
            <div style={{ marginTop: '1rem', fontWeight: 600 }}>Loading Student Dashboard...</div>
          </div>
        </div>
      </StudentLayout>
    );
  }

  const { student, stats, subjectAttendance, recentLogs } = data || {};

  return (
    <StudentLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {/* Welcome Banner */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              Welcome back, {student?.name || 'Alex Mercer'} 👋
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Roll No: <span style={{ color: '#38bdf8', fontWeight: 600 }}>{student?.rollNo}</span> | Department of {student?.departmentName} ({student?.semester})
            </p>
          </div>

          {!student?.faceRegistered && (
            <button onClick={() => navigate('/student/face-registration')} className="btn-primary" style={{ padding: '10px 20px' }}>
              <ScanFace size={18} /> Register Face Vector Now
            </button>
          )}
        </div>

        {/* 4 Metric Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
          {/* Overall Attendance Percentage */}
          <div className="metric-card" style={{ '--glow-color': 'rgba(16, 185, 129, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Overall Attendance</span>
              <TrendingUp size={22} color="#34d399" />
            </div>
            <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#34d399' }}>
              {stats?.overallPercentage || 94.5}%
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Target &gt; 75.0% Required
            </div>
          </div>

          {/* Total Present */}
          <div className="metric-card" style={{ '--glow-color': 'rgba(99, 102, 241, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Present Sessions</span>
              <CheckCircle2 size={22} color="#818cf8" />
            </div>
            <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#fff' }}>
              {stats?.presentCount || 10}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#818cf8', marginTop: '0.5rem' }}>Classes Attended</div>
          </div>

          {/* Total Absent */}
          <div className="metric-card" style={{ '--glow-color': 'rgba(244, 63, 94, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Absent Sessions</span>
              <XCircle size={22} color="#fb7185" />
            </div>
            <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#fff' }}>
              {stats?.absentCount || 1}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#fb7185', marginTop: '0.5rem' }}>Missed Lectures</div>
          </div>

          {/* Total Late */}
          <div className="metric-card" style={{ '--glow-color': 'rgba(245, 158, 11, 0.4)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Late Sessions</span>
              <Clock size={22} color="#fbbf24" />
            </div>
            <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#fff' }}>
              {stats?.lateCount || 1}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#fbbf24', marginTop: '0.5rem' }}>Late Arrivals</div>
          </div>
        </div>

        {/* Subject-Wise Attendance Progress */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>Subject-Wise Attendance Breakdown</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Class attendance percentage across all enrolled subjects</p>
            </div>
            <button onClick={() => navigate('/student/attendance')} className="btn-secondary" style={{ fontSize: '0.8rem' }}>
              View History <ArrowRight size={14} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
            {subjectAttendance?.map((subj) => (
              <div key={subj.id} style={{ background: 'rgba(15, 23, 42, 0.8)', padding: '1.25rem', borderRadius: '14px', border: '1px solid var(--border-glass)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#38bdf8', background: 'rgba(6, 182, 212, 0.15)', padding: '2px 8px', borderRadius: '6px', border: '1px solid rgba(6, 182, 212, 0.3)' }}>
                      {subj.code}
                    </span>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginTop: '6px' }}>{subj.name}</h3>
                  </div>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: subj.percentage >= 85 ? '#34d399' : subj.percentage >= 75 ? '#fbbf24' : '#fb7185' }}>
                    {subj.percentage}%
                  </span>
                </div>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Attended {subj.presentClasses} of {subj.totalClasses} classes
                </div>

                {/* Progress bar */}
                <div style={{ height: '8px', background: 'rgba(255,255,255,0.06)', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${subj.percentage}%`,
                      background: subj.percentage >= 85 ? 'linear-gradient(90deg, #10b981 0%, #059669 100%)' : 'linear-gradient(90deg, #f59e0b 0%, #d97706 100%)',
                      borderRadius: '4px',
                      transition: 'width 0.6s ease'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Attendance Logs */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1.25rem' }}>
            Recent Attendance Activity
          </h2>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left' }}>
                  <th style={{ padding: '12px' }}>Subject</th>
                  <th style={{ padding: '12px' }}>Date & Time</th>
                  <th style={{ padding: '12px' }}>Status</th>
                  <th style={{ padding: '12px' }}>AI Verification</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs?.map((log) => (
                  <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '14px', fontWeight: 600, color: '#fff' }}>
                      {log.subjectName}
                      <span style={{ display: 'block', fontSize: '0.75rem', color: '#38bdf8', fontWeight: 500 }}>{log.subjectCode}</span>
                    </td>
                    <td style={{ padding: '14px', color: 'var(--text-muted)' }}>
                      {log.date} ({log.time})
                    </td>
                    <td style={{ padding: '14px' }}>
                      {log.status === 'Present' && <span className="badge badge-present">Present</span>}
                      {log.status === 'Late' && <span className="badge badge-late">Late</span>}
                      {log.status === 'Absent' && <span className="badge badge-absent">Absent</span>}
                    </td>
                    <td style={{ padding: '14px', color: '#38bdf8', fontWeight: 600, fontSize: '0.8rem' }}>
                      {log.confidence}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
};

export default StudentDashboard;
