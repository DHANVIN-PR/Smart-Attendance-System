import React, { useEffect, useState } from 'react';
import TeacherLayout from '../../components/layout/TeacherLayout';
import api from '../../services/api';
import {
  History,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Download,
  Edit2,
  RefreshCw,
  Sparkles,
  Filter
} from 'lucide-react';

const AttendanceHistory = () => {
  const [logs, setLogs] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedSubj, setSelectedSubj] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Override Modal
  const [selectedLog, setSelectedLog] = useState(null);
  const [overrideStatus, setOverrideStatus] = useState('Present');

  useEffect(() => {
    fetchMeta();
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [search, selectedSubj, selectedStatus]);

  const fetchMeta = async () => {
    try {
      const res = await api.get('/teachers/me/subjects');
      if (res.data.success) {
        setSubjects(res.data.subjects);
      }
    } catch (err) {
      console.error('Error loading meta subjects:', err);
    }
  };

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports/attendance', {
        params: {
          search,
          subjectId: selectedSubj,
          status: selectedStatus
        }
      });
      if (res.data.success) {
        setLogs(res.data.logs);
        setSummary(res.data.summary);
      }
    } catch (err) {
      console.error('Error fetching logs:', err);
    } finally {
      setLoading(false);
    }
  };

  // Manual Attendance Override (Mark Present / Mark Absent / Edit)
  const handleOverrideStatus = async (logId, newStatus) => {
    try {
      const res = await api.put(`/attendance/log/${logId}`, { status: newStatus });
      if (res.data.success) {
        setSelectedLog(null);
        fetchLogs();
      }
    } catch (err) {
      alert('Failed to update attendance status.');
    }
  };

  const handleExportCSV = () => {
    window.open('http://localhost:5000/api/reports/export-csv', '_blank');
  };

  return (
    <TeacherLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              Attendance History & Management
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Review session records, manually override attendance, and correct log entries
            </p>
          </div>

          <button onClick={handleExportCSV} className="btn-primary">
            <Download size={18} /> Export Attendance CSV
          </button>
        </div>

        {/* Filters Bar */}
        <div className="glass-panel" style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
            <Search size={18} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search by student name or roll number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '38px' }}
            />
          </div>

          <div style={{ width: '220px' }}>
            <select value={selectedSubj} onChange={(e) => setSelectedSubj(e.target.value)} className="select-field">
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>[{s.code}] {s.name}</option>
              ))}
            </select>
          </div>

          <div style={{ width: '160px' }}>
            <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="select-field">
              <option value="all">All Status</option>
              <option value="present">Present Only</option>
              <option value="late">Late Only</option>
              <option value="absent">Absent Only</option>
            </select>
          </div>
        </div>

        {/* Logs Table */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#34d399' }}>
              <RefreshCw size={24} className="animate-spin" /> Loading attendance records...
            </div>
          ) : logs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No attendance logs found matching filters.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left' }}>
                    <th style={{ padding: '12px' }}>Student Profile</th>
                    <th style={{ padding: '12px' }}>Subject</th>
                    <th style={{ padding: '12px' }}>Date & Time</th>
                    <th style={{ padding: '12px' }}>Current Status</th>
                    <th style={{ padding: '12px' }}>AI Verification</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>Manual Override Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '14px' }}>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{log.studentName}</div>
                        <div style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 600 }}>{log.rollNo}</div>
                      </td>
                      <td style={{ padding: '14px' }}>
                        <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{log.subjectName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{log.subjectCode}</div>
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
                      <td style={{ padding: '14px', color: '#38bdf8', fontSize: '0.8rem', fontWeight: 600 }}>
                        {log.confidence}
                      </td>
                      <td style={{ padding: '14px', textAlign: 'right' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px' }}>
                          <button
                            onClick={() => handleOverrideStatus(log.id, 'Present')}
                            title="Mark Present"
                            style={{ padding: '6px 10px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '8px', color: '#34d399', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <CheckCircle2 size={14} /> Present
                          </button>
                          <button
                            onClick={() => handleOverrideStatus(log.id, 'Absent')}
                            title="Mark Absent"
                            style={{ padding: '6px 10px', background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '8px', color: '#fb7185', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            <XCircle size={14} /> Absent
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
      </div>
    </TeacherLayout>
  );
};

export default AttendanceHistory;
