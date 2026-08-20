import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import StudentLayout from '../../components/layout/StudentLayout';
import api from '../../services/api';
import {
  User,
  GraduationCap,
  Mail,
  Phone,
  Building2,
  ScanFace,
  ShieldCheck,
  RefreshCw,
  Sparkles
} from 'lucide-react';

const Profile = () => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await api.get('/students/me/dashboard');
      if (res.data.success) {
        setStudent(res.data.student);
      }
    } catch (err) {
      console.error('Error fetching student profile:', err);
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
            <div style={{ marginTop: '1rem', fontWeight: 600 }}>Loading Profile Information...</div>
          </div>
        </div>
      </StudentLayout>
    );
  }

  return (
    <StudentLayout>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '800px' }}>
        {/* Header */}
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            Student Profile Information
          </h1>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Institutional identity, academic enrollment, and biometric face registration state
          </p>
        </div>

        {/* Profile Card */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
            <img
              src={student?.facePhoto || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=250&q=80'}
              alt={student?.name}
              style={{ width: '90px', height: '90px', borderRadius: '20px', objectFit: 'cover', border: '3px solid #06b6d4' }}
            />
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#fff' }}>{student?.name || 'Alex Mercer'}</h2>
              <div style={{ fontSize: '0.9rem', color: '#38bdf8', fontWeight: 700, marginTop: '2px' }}>
                Roll No: {student?.rollNo}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Status: <span className="badge badge-active">{student?.status || 'Active'}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.25rem', background: 'rgba(15, 23, 42, 0.8)', padding: '1.5rem', borderRadius: '16px' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Mail size={14} /> Official Email
              </span>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff', marginTop: '4px' }}>{student?.email}</div>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Phone size={14} /> Phone Number
              </span>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff', marginTop: '4px' }}>{student?.phone || '+1 (555) 901-2345'}</div>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Building2 size={14} /> Academic Department
              </span>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff', marginTop: '4px' }}>{student?.departmentName}</div>
            </div>

            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <GraduationCap size={14} /> Current Semester
              </span>
              <div style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff', marginTop: '4px' }}>{student?.semester}</div>
            </div>
          </div>
        </div>

        {/* Biometric Face Vector Status Card */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck color="#38bdf8" /> AI Face Embedding Status
            </h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
              {student?.faceRegistered
                ? 'Your 128-dimensional facial biometric embedding vector is encoded & active.'
                : 'Your face embedding is not registered yet. Please upload photo or scan webcam.'}
            </p>
          </div>

          <button onClick={() => navigate('/student/face-registration')} className="btn-primary">
            <ScanFace size={18} /> {student?.faceRegistered ? 'Update Face Registration' : 'Register Face Now'}
          </button>
        </div>
      </div>
    </StudentLayout>
  );
};

export default Profile;
