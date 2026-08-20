import React, { useEffect, useState } from 'react';
import StudentLayout from '../../components/layout/StudentLayout';
import api from '../../services/api';
import {
  CalendarCheck,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  RefreshCw,
  Zap,
  Sparkles,
  Download
} from 'lucide-react';

const AttendanceHistory = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [realtimeNotice, setRealtimeNotice] = useState('');

  useEffect(() => {
    fetchLogs();
    setupRealtimeListener();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/students/me/attendance');
      if (res.data.success) {
        setLogs(res.data.logs);
      }
    } catch (err) {
      console.error('Error fetching student logs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Near-Real-Time SSE EventSource Listener for Automatic Teacher Change Updates!
  const setupRealtimeListener = () => {
    try {
      const eventSource = new EventSource('http://localhost:5000/api/attendance/stream');

      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.type === 'ATTENDANCE_MARKED' || data.type === 'ATTENDANCE_OVERRIDE') {
          // Trigger immediate refresh and show real-time notification badge
          fetchLogs();
          setRealtimeNotice(`⚡ Real-time Update: Teacher logged attendance for ${data.subjectCode || 'Class'}`);
          setTimeout(() => setRealtimeNotice(''), 4000);
        }
      };

      return () => eventSource.close();
    } catch (err) {
      console.warn('Real-time EventSource stream notice:', err);
    }
  };

  const filteredLogs = logs.filter((log) => {
    const matchesSearch = !search ||
      log.subjectName.toLowerCase().includes(search.toLowerCase()) ||
      log.subjectCode.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || log.status.toLowerCase() === selectedStatus.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <StudentLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <CalendarCheck color="#38bdf8" /> My Attendance History
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Complete log of all class attendance sessions, AI face verification logs, and teacher updates
            </p>
          </div>
        </div>

        {/* Real-time Notice Banner */}
        {realtimeNotice && (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.4)', borderRadius: '12px', padding: '12px 16px', color: '#34d399', fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px', animation: 'fadeIn 0.3s ease' }}>
            <Zap size={18} /> {realtimeNotice}
          </div>
        )}

        {/* Filters Bar */}
        <div className="glass-panel" style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
            <Search size={18} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search by subject code or subject name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '38px' }}
            />
          </div>

          <div style={{ width: '180px' }}>
            <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="select-field">
              <option value="all">All Status</option>
              <option value="present">Present Only</option>
              <option value="late">Late Only</option>
              <option value="absent">Absent Only</option>
            </select>
          </div>
        </div>

        {/* Attendance Logs Table */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#38bdf8' }}>
              <RefreshCw size={24} className="animate-spin" /> Fetching attendance records...
            </div>
          ) : filteredLogs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No attendance logs found matching filters.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left' }}>
                    <th style={{ padding: '12px' }}>Subject</th>
                    <th style={{ padding: '12px' }}>Date & Time</th>
                    <th style={{ padding: '12px' }}>Attendance Status</th>
                    <th style={{ padding: '12px' }}>AI Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLogs.map((log) => (
                    <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '14px' }}>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{log.subjectName}</div>
                        <div style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 600 }}>{log.subjectCode}</div>
                      </td>
                      <td style={{ padding: '14px', color: 'var(--text-muted)' }}>
                        <div>{log.date}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{log.time}</div>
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
          )}
        </div>
      </div>
    </StudentLayout>
  );
};

export default AttendanceHistory;
