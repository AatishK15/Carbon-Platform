'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  name: string;
  email: string;
  points: number;
  streak: number;
  totalEmissions: number;
  createdAt: string;
}

interface Achievement {
  id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  points: number;
  earnedAt: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [name, setName] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then((r) => r.json()),
      fetch('/api/achievements').then((r) => r.json()),
    ]).then(([userData, achievementsData]) => {
      if (userData.success && userData.data?.user) {
        setUser(userData.data.user);
        setName(userData.data.user.name);
      }
      if (achievementsData.success) setAchievements(achievementsData.data?.earned || []);
    });
  }, []);

  async function handleUpdateName() {
    setError('');
    setMessage('');
    const res = await fetch('/api/auth/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    if (data.success) {
      setUser(data.data);
      setEditingName(false);
      setMessage('Name updated successfully');
    } else {
      setError(data.error || 'Update failed');
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setMessage('');
    const res = await fetch('/api/auth/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (data.success) {
      setMessage('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
    } else {
      setError(data.error || 'Password change failed');
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  if (!user) {
    return <div className="loading-page"><span className="spinner-sm" /><span>Loading...</span></div>;
  }

  return (
    <div>
      <h1 className="page-title">Profile</h1>
      <p className="page-subtitle">Manage your account and view achievements</p>

      {message && (
        <div style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--accent)', padding: '12px 16px', borderRadius: 'var(--radius-md)', marginBottom: 20, fontWeight: 500 }}>
          {message}
        </div>
      )}
      {error && <div className="auth-error" style={{ marginBottom: 20 }}>{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, maxWidth: 900 }}>
        {/* User Info */}
        <div className="card">
          <div className="flex items-center gap-md" style={{ marginBottom: 24 }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%', background: 'var(--gradient-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 700, color: 'white',
            }}>
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              {editingName ? (
                <div className="flex gap-sm">
                  <input
                    className="form-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ padding: '6px 10px', fontSize: '0.9rem' }}
                  />
                  <button className="btn btn-primary btn-sm" onClick={handleUpdateName}>Save</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setEditingName(false); setName(user.name); }}>Cancel</button>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                    {user.name}
                    <button className="btn-ghost" onClick={() => setEditingName(true)} style={{ marginLeft: 6, fontSize: '0.8rem' }}>✏️</button>
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{user.email}</div>
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <div className="stat-card card-sm" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent)' }}>{user.points}</div>
              <div className="stat-label">Points</div>
            </div>
            <div className="stat-card card-sm" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--accent-orange)' }}>🔥 {user.streak}</div>
              <div className="stat-label">Streak</div>
            </div>
            <div className="stat-card card-sm" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 700 }}>{(user.totalEmissions / 1000).toFixed(2)}</div>
              <div className="stat-label">Tonnes CO₂</div>
            </div>
          </div>

          <div style={{ marginTop: 16, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Member since {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </div>
        </div>

        {/* Change Password */}
        <div className="card">
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>🔒 Change Password</h3>
          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input type="password" className="form-input" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
            </div>
            <div className="form-group">
              <label className="form-label">New Password</label>
              <input type="password" className="form-input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} />
              <span className="form-hint">Min 8 chars, uppercase, lowercase, number, special char</span>
            </div>
            <button type="submit" className="btn btn-secondary btn-full">Update Password</button>
          </form>

          <button onClick={handleLogout} className="btn btn-danger btn-full" style={{ marginTop: 16 }}>
            Sign Out
          </button>
        </div>
      </div>

      {/* Achievements */}
      <div style={{ marginTop: 32 }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 16 }}>🏆 Achievements ({achievements.length})</h2>
        {achievements.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏅</div>
            <p className="empty-text">No achievements yet</p>
            <p className="empty-hint">Keep logging emissions and completing challenges to earn badges!</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {achievements.map((a) => (
              <div key={a.id} className="achievement-card">
                <div className="achievement-icon">{a.icon}</div>
                <div>
                  <div className="achievement-title">{a.title}</div>
                  <div className="achievement-desc">{a.description}</div>
                  <div className="achievement-points">+{a.points} points</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
