import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Sparkles,
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  UserCheck,
  GraduationCap
} from 'lucide-react';

const Login = () => {
  const [activeRole, setActiveRole] = useState('admin'); // 'admin' | 'teacher' | 'student'
  const [email, setEmail] = useState('admin@attendance.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const { login, error } = useAuth();
  const navigate = useNavigate();

  const handleRoleTabChange = (role) => {
    setActiveRole(role);
    if (role === 'admin') {
      setEmail('admin@attendance.com');
      setPassword('admin123');
    } else if (role === 'teacher') {
      setEmail('robert.vance@attendance.edu');
      setPassword('teacher123');
    } else if (role === 'student') {
      setEmail('alex.mercer@student.edu');
      setPassword('student123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      const savedUser = JSON.parse(localStorage.getItem('attendance_admin_user') || '{}');
      if (savedUser.role === 'student' || activeRole === 'student') {
        navigate('/student/dashboard');
      } else if (savedUser.role === 'teacher' || activeRole === 'teacher') {
        navigate('/teacher/dashboard');
      } else {
        navigate('/admin/dashboard');
      }
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'radial-gradient(circle at 50% 20%, #1e1b4b 0%, #0b0f19 70%)',
      padding: '1.5rem'
    }}>
      <div className="glass-panel" style={{
        width: '100%',
        maxWidth: '480px',
        padding: '2.5rem',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Glow header */}
        <div style={{
          position: 'absolute',
          top: '-60px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '220px',
          height: '220px',
          background: activeRole === 'student'
            ? 'radial-gradient(circle, rgba(6, 182, 212, 0.4) 0%, transparent 70%)'
            : activeRole === 'teacher'
            ? 'radial-gradient(circle, rgba(16, 185, 129, 0.4) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(99, 102, 241, 0.4) 0%, transparent 70%)',
          pointerEvents: 'none',
          transition: 'all 0.3s ease'
        }} />

        {/* Portal Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '16px',
            background: activeRole === 'student'
              ? 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)'
              : activeRole === 'teacher'
              ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
              : 'var(--accent-gradient)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 25px rgba(99, 102, 241, 0.4)',
            marginBottom: '1rem'
          }}>
            {activeRole === 'student' && <GraduationCap size={28} color="#fff" />}
            {activeRole === 'teacher' && <UserCheck size={28} color="#fff" />}
            {activeRole === 'admin' && <Sparkles size={28} color="#fff" />}
          </div>

          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
            {activeRole === 'student' && 'Student Portal Authentication'}
            {activeRole === 'teacher' && 'Faculty Staff Portal Login'}
            {activeRole === 'admin' && 'Admin Portal Authentication'}
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Select your role tab below to sign in
          </p>
        </div>

        {/* Role Selection Tabs */}
        <div style={{
          display: 'flex',
          gap: '6px',
          background: 'rgba(15, 23, 42, 0.8)',
          padding: '4px',
          borderRadius: '14px',
          border: '1px solid var(--border-glass)',
          marginBottom: '1.5rem'
        }}>
          <button
            type="button"
            onClick={() => handleRoleTabChange('admin')}
            style={{
              flex: 1,
              padding: '10px 6px',
              borderRadius: '10px',
              border: 'none',
              background: activeRole === 'admin' ? 'var(--accent-gradient)' : 'transparent',
              color: activeRole === 'admin' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
          >
            <ShieldCheck size={14} /> Admin
          </button>

          <button
            type="button"
            onClick={() => handleRoleTabChange('teacher')}
            style={{
              flex: 1,
              padding: '10px 6px',
              borderRadius: '10px',
              border: 'none',
              background: activeRole === 'teacher' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'transparent',
              color: activeRole === 'teacher' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
          >
            <UserCheck size={14} /> Teacher
          </button>

          <button
            type="button"
            onClick={() => handleRoleTabChange('student')}
            style={{
              flex: 1,
              padding: '10px 6px',
              borderRadius: '10px',
              border: 'none',
              background: activeRole === 'student' ? 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)' : 'transparent',
              color: activeRole === 'student' ? '#fff' : 'var(--text-muted)',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              transition: 'all 0.2s ease'
            }}
          >
            <GraduationCap size={14} /> Student
          </button>
        </div>

        {error && (
          <div style={{
            background: 'rgba(244, 63, 94, 0.15)',
            border: '1px solid rgba(244, 63, 94, 0.3)',
            borderRadius: '12px',
            padding: '12px',
            marginBottom: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            color: '#fb7185',
            fontSize: '0.85rem'
          }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
              {activeRole === 'student' ? 'Student Email' : activeRole === 'teacher' ? 'Faculty Email' : 'Admin Email'}
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} color="#64748b" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="email"
                required
                placeholder={activeRole === 'student' ? 'alex.mercer@student.edu' : activeRole === 'teacher' ? 'robert.vance@attendance.edu' : 'admin@attendance.com'}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '42px', height: '46px' }}
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '6px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} color="#64748b" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                style={{ paddingLeft: '42px', height: '46px' }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{
              height: '46px',
              width: '100%',
              fontSize: '0.95rem',
              marginTop: '0.5rem',
              background: activeRole === 'student'
                ? 'linear-gradient(135deg, #06b6d4 0%, #0284c7 100%)'
                : activeRole === 'teacher'
                ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                : 'var(--accent-gradient)'
            }}
          >
            {loading ? 'Authenticating...' : (
              <>
                Sign In as {activeRole.charAt(0).toUpperCase() + activeRole.slice(1)} <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* Quick Demo Credentials Assistant */}
        <div style={{
          marginTop: '1.5rem',
          paddingTop: '1.25rem',
          borderTop: '1px solid var(--border-glass)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
            Click below to auto-fill credentials for demo:
          </div>

          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
            <button
              onClick={() => handleRoleTabChange('admin')}
              style={{
                background: 'rgba(99, 102, 241, 0.12)',
                border: '1px solid rgba(99, 102, 241, 0.25)',
                borderRadius: '8px',
                padding: '6px 12px',
                color: '#818cf8',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Admin Demo
            </button>

            <button
              onClick={() => handleRoleTabChange('teacher')}
              style={{
                background: 'rgba(16, 185, 129, 0.12)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                borderRadius: '8px',
                padding: '6px 12px',
                color: '#34d399',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Teacher Demo
            </button>

            <button
              onClick={() => handleRoleTabChange('student')}
              style={{
                background: 'rgba(6, 182, 212, 0.12)',
                border: '1px solid rgba(6, 182, 212, 0.25)',
                borderRadius: '8px',
                padding: '6px 12px',
                color: '#38bdf8',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Student Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
