'use client';

import { useEffect, useState } from 'react';

interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  avatarUrl: string | null;
  totalReduction: number;
  points: number;
  streak: number;
}

interface CurrentUser {
  id: string;
  name: string;
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/leaderboard?limit=50').then((r) => r.json()),
      fetch('/api/auth/me').then((r) => r.json()),
    ]).then(([leaderboardData, userData]) => {
      if (leaderboardData.success) setEntries(leaderboardData.data);
      if (userData.success && userData.data?.user) {
        setCurrentUser({ id: userData.data.user.id, name: userData.data.user.name });
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="loading-page"><span className="spinner-sm" /><span>Loading leaderboard...</span></div>;
  }

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);
  const userRank = entries.findIndex((e) => e.userId === currentUser?.id);

  const podiumClasses = ['second', 'first', 'third'];
  const rankClasses = ['silver', 'gold', 'bronze'];
  const medals = ['🥈', '🥇', '🥉'];

  return (
    <div>
      <div className="flex items-center justify-between mb-md">
        <div>
          <h1 className="page-title">Leaderboard</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            See how you stack up against the community
          </p>
        </div>
        {userRank >= 0 && (
          <div className="stat-card card-sm" style={{ textAlign: 'center', padding: '10px 20px' }}>
            <div style={{ fontWeight: 800, fontSize: '1.2rem', color: 'var(--accent)' }}>#{userRank + 1}</div>
            <div className="stat-label">Your Rank</div>
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🏆</div>
          <p className="empty-text">No entries yet</p>
          <p className="empty-hint">Start logging emissions and earning points to appear here</p>
        </div>
      ) : (
        <>
          {/* Podium */}
          {top3.length >= 3 && (
            <div className="podium">
              {[1, 0, 2].map((idx) => {
                const entry = top3[idx];
                if (!entry) return null;
                return (
                  <div key={entry.userId} className={`podium-item ${podiumClasses[idx]}`}>
                    <div className={`podium-rank ${rankClasses[idx]}`}>{medals[idx]}</div>
                    <div className="podium-avatar">
                      {entry.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="podium-name">{entry.name}</div>
                    <div className="podium-points">⭐ {entry.points} pts</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      🔥 {entry.streak} day streak
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* If less than 3, show them inline */}
          {top3.length < 3 && top3.length > 0 && (
            <div className="podium" style={{ marginBottom: 24 }}>
              {top3.map((entry, idx) => (
                <div key={entry.userId} className={`podium-item ${idx === 0 ? 'first' : idx === 1 ? 'second' : 'third'}`}>
                  <div className={`podium-rank ${idx === 0 ? 'gold' : idx === 1 ? 'silver' : 'bronze'}`}>
                    {idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉'}
                  </div>
                  <div className="podium-avatar">{entry.name.charAt(0).toUpperCase()}</div>
                  <div className="podium-name">{entry.name}</div>
                  <div className="podium-points">⭐ {entry.points} pts</div>
                </div>
              ))}
            </div>
          )}

          {/* Rest of leaderboard */}
          {rest.length > 0 && (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {rest.map((entry) => {
                const isCurrentUser = entry.userId === currentUser?.id;
                return (
                  <div
                    key={entry.userId}
                    className={`leaderboard-row ${isCurrentUser ? 'highlight' : ''}`}
                  >
                    <div className="leaderboard-rank">{entry.rank}</div>
                    <div className="leaderboard-avatar">
                      {entry.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="leaderboard-info">
                      <div className="leaderboard-name">
                        {entry.name}
                        {isCurrentUser && <span style={{ color: 'var(--accent)', fontSize: '0.78rem', marginLeft: 8 }}>← You</span>}
                      </div>
                    </div>
                    <div className="leaderboard-stats">
                      <span>🔥 {entry.streak}d</span>
                      <span style={{ color: 'var(--accent)', fontWeight: 600 }}>⭐ {entry.points} pts</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Current user not in visible list */}
          {userRank >= 0 && userRank >= entries.length && currentUser && (
            <div style={{ marginTop: 16, textAlign: 'center', fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              You are ranked <strong style={{ color: 'var(--accent)' }}>#{userRank + 1}</strong> — keep earning points to climb higher!
            </div>
          )}
        </>
      )}
    </div>
  );
}
