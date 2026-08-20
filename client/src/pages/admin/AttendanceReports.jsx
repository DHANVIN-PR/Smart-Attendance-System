import React, { useEffect, useState } from 'react';
import AdminLayout from '../../components/layout/AdminLayout';
import api from '../../services/api';
import {
  FileSpreadsheet,
  Download,
  Printer,
  Search,
  Filter,
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  RefreshCw,
  Sparkles
} from 'lucide-react';

const AttendanceReports = () => {
  const [reports, setReports] = useState([]);
  const [summary, setSummary] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedSubj, setSelectedSubj] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    fetchMeta();
  }, []);

  useEffect(() => {
    fetchReports();
  }, [search, selectedDept, selectedSubj, selectedStatus]);

  const fetchMeta = async () => {
    try {
      const [deptRes, subjRes] = await Promise.all([
        api.get('/academics/departments'),
        api.get('/academics/subjects')
      ]);

      if (deptRes.data.success) setDepartments(deptRes.data.departments);
      if (subjRes.data.success) setSubjects(subjRes.data.subjects);
    } catch (err) {
      console.error('Error loading metadata:', err);
    }
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.get('/reports/attendance', {
        params: {
          search,
          departmentId: selectedDept,
          subjectId: selectedSubj,
          status: selectedStatus
        }
      });

      if (res.data.success) {
        setReports(res.data.logs);
        setSummary(res.data.summary);
      }
    } catch (err) {
      console.error('Error fetching attendance reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    window.open('http://localhost:5000/api/reports/export-csv', '_blank');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AdminLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
              Attendance Reports & Analytics
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
              Comprehensive face recognition logs, institutional attendance records, and exportable reports
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button onClick={handleExportCSV} className="btn-primary">
              <Download size={18} /> Export CSV
            </button>
            <button onClick={handlePrint} className="btn-secondary">
              <Printer size={18} /> Print Report
            </button>
          </div>
        </div>

        {/* Summary Metric Strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Total Logged Records</span>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fff', marginTop: '4px' }}>
              {summary?.total || 0}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Overall Attendance %</span>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>
              {summary?.attendancePercentage || 0}%
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Present Count</span>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#34d399', marginTop: '4px' }}>
              {summary?.present || 0}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Late Count</span>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fbbf24', marginTop: '4px' }}>
              {summary?.late || 0}
            </div>
          </div>

          <div className="glass-panel" style={{ padding: '1.25rem' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Absent Count</span>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fb7185', marginTop: '4px' }}>
              {summary?.absent || 0}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-panel" style={{ padding: '1rem 1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
            <Search size={18} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search student, roll no, or subject..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input-field"
              style={{ paddingLeft: '38px' }}
            />
          </div>

          <div style={{ width: '180px' }}>
            <select value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)} className="select-field">
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
              ))}
            </select>
          </div>

          <div style={{ width: '180px' }}>
            <select value={selectedSubj} onChange={(e) => setSelectedSubj(e.target.value)} className="select-field">
              <option value="all">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>[{s.code}] {s.name}</option>
              ))}
            </select>
          </div>

          <div style={{ width: '150px' }}>
            <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="select-field">
              <option value="all">All Status</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
            </select>
          </div>
        </div>

        {/* Reports Table */}
        <div className="glass-panel" style={{ padding: '1.25rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: '#818cf8' }}>
              <RefreshCw size={24} className="animate-spin" /> Fetching attendance reports...
            </div>
          ) : reports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
              No attendance records found matching filters.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.05em', textAlign: 'left' }}>
                    <th style={{ padding: '12px' }}>Roll No & Student</th>
                    <th style={{ padding: '12px' }}>Subject Code & Name</th>
                    <th style={{ padding: '12px' }}>Department</th>
                    <th style={{ padding: '12px' }}>Date & Time</th>
                    <th style={{ padding: '12px' }}>Attendance Status</th>
                    <th style={{ padding: '12px' }}>AI Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((log) => (
                    <tr key={log.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '14px' }}>
                        <div style={{ fontWeight: 600, color: '#fff' }}>{log.studentName}</div>
                        <div style={{ fontSize: '0.75rem', color: '#818cf8', fontWeight: 600 }}>{log.rollNo}</div>
                      </td>
                      <td style={{ padding: '14px' }}>
                        <div style={{ fontWeight: 600, color: '#e2e8f0' }}>{log.subjectName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{log.subjectCode}</div>
                      </td>
                      <td style={{ padding: '14px', color: 'var(--text-muted)' }}>{log.departmentName}</td>
                      <td style={{ padding: '14px', color: 'var(--text-muted)' }}>
                        <div>{log.date}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{log.time}</div>
                      </td>
                      <td style={{ padding: '14px' }}>
                        {log.status === 'Present' && <span className="badge badge-present">Present</span>}
                        {log.status === 'Late' && <span className="badge badge-late">Late</span>}
                        {log.status === 'Absent' && <span className="badge badge-absent">Absent</span>}
                      </td>
                      <td style={{ padding: '14px' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#38bdf8' }}>
                          {log.confidence}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AttendanceReports;
