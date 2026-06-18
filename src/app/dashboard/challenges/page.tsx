'use client';

import { useEffect, useState, useCallback } from 'react';

interface Challenge {
  id: string;
  title: string;
  description: string;
  category: string;
  points: number;
  difficulty: string;
  durationDays: number;
  targetReduction: number;
  startDate: string;
  endDate: string;
  participantCount: number;
  isJoined: boolean;
  userStatus: string | null;
  userProgress: number;
}

const CATEGORY_ICONS: Record<string, string> = {
  transport: '🚗', electricity: '⚡', food: '🍽️', waste: '🗑️', lifestyle: '🛍️',
};

const CATEGORY_LABELS: Record<string, string> = {
  transport: 'Transport', electricity: 'Electricity', food: 'Food', waste: 'Waste', lifestyle: 'Lifestyle',
};

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [joining, setJoining] = useState<string | null>(null);

  const fetchChallenges = useCallback(async () => {
    try {
      const res = await fetch('/api/challenges');
      const data = await res.json();
      if (data.success) setChallenges(data.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => { fetchChallenges(); }, [fetchChallenges]);

  async function handleJoin(challengeId: string) {
    setJoining(challengeId);
    try {
      const res = await fetch(`/api/challenges/${challengeId}/join`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        fetchChallenges();
      } else {
        alert(data.error || 'Failed to join');
      }
    } catch {
      alert('Network error');
    }
    setJoining(null);
  }

  const categories = ['all', ...new Set(challenges.map((c) => c.category))];
  const filtered = filter === 'all' ? challenges : challenges.filter((c) => c.category === filter);

  const joinedCount = challenges.filter((c) => c.isJoined).length;
  const completedCount = challenges.filter((c) => c.userStatus === 'completed').length;

  if (loading) {
    return <div className="loading-page"><span className="spinner-sm" /><span>Loading challenges...</span></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-md">
        <div>
          <h1 className="page-title">Challenges</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Join community challenges to reduce your footprint and earn points
          </p>
        </div>
        <div className="flex gap-sm" style={{ fontSize: '0.85rem' }}>
          <div className="stat-card card-sm" style={{ textAlign: 'center', padding: '10px 16px' }}>
            <div style={{ fontWeight: 700, color: 'var(--accent)' }}>{joinedCount}</div>
            <div className="stat-label">Joined</div>
          </div>
          <div className="stat-card card-sm" style={{ textAlign: 'center', padding: '10px 16px' }}>
            <div style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>{completedCount}</div>
            <div className="stat-label">Completed</div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="tab-filter" style={{ marginBottom: 24 }}>
        {categories.map((cat) => (
          <button
            key={cat}
            className={`tab-btn ${filter === cat ? 'active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat === 'all' ? '🌍 All' : `${CATEGORY_ICONS[cat] || ''} ${CATEGORY_LABELS[cat] || cat}`}
          </button>
        ))}
      </div>

      {/* Challenge Grid */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">⚡</div>
          <p className="empty-text">No challenges found</p>
          <p className="empty-hint">Check back later for new challenges</p>
        </div>
      ) : (
        <div className="challenge-grid">
          {filtered.map((challenge) => (
            <div key={challenge.id} className="challenge-card">
              <div className="challenge-header">
                <div>
                  <div className="challenge-title">{challenge.title}</div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                    <span className={`category-badge ${challenge.category}`}>
                      {CATEGORY_ICONS[challenge.category]} {challenge.category}
                    </span>
                    <span className={`difficulty-badge ${challenge.difficulty}`}>
                      {challenge.difficulty}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--accent)' }}>{challenge.points}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Points</div>
                </div>
              </div>

              <div className="challenge-desc">{challenge.description}</div>

              {/* Progress for joined challenges */}
              {challenge.isJoined && (
                <div>
                  <div className="goal-progress-label">
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
                      {challenge.userStatus === 'completed' ? '✅ Completed' : 'Your Progress'}
                    </span>
                    <span className="goal-progress-value" style={{ fontSize: '0.82rem' }}>{challenge.userProgress}%</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div className="progress-bar-fill" style={{ width: `${Math.min(100, challenge.userProgress)}%` }} />
                  </div>
                </div>
              )}

              <div className="challenge-footer">
                <div className="challenge-meta">
                  <span className="challenge-meta-item">📅 {challenge.durationDays} days</span>
                  <span className="challenge-meta-item">📉 {challenge.targetReduction}% target</span>
                  <span className="challenge-meta-item">👥 {challenge.participantCount} joined</span>
                </div>
                {challenge.isJoined ? (
                  <span className={`status-badge ${challenge.userStatus || 'active'}`}>
                    {challenge.userStatus === 'completed' ? '✓ Done' : 'Joined'}
                  </span>
                ) : (
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleJoin(challenge.id)}
                    disabled={joining === challenge.id}
                  >
                    {joining === challenge.id ? <><span className="spinner-sm" /> Joining...</> : 'Join Challenge'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
