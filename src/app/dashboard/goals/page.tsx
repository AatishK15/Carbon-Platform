'use client';

import { useEffect, useState, useCallback } from 'react';

interface Goal {
  id: string;
  title: string;
  description: string | null;
  targetReduction: number;
  baselineEmission: number;
  period: string;
  startDate: string;
  endDate: string;
  status: string;
  progress: number;
  isOnTrack: boolean;
  currentEmissions: number;
}

const PERIOD_LABELS: Record<string, string> = {
  weekly: 'Weekly',
  monthly: 'Monthly',
  yearly: 'Yearly',
};

export default function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [targetReduction, setTargetReduction] = useState('10');
  const [baselineEmission, setBaselineEmission] = useState('100');
  const [period, setPeriod] = useState('monthly');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');

  const fetchGoals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/goals');
      const data = await res.json();
      if (data.success) setGoals(data.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchGoals();
    // Set default end date to 30 days from now
    const end = new Date();
    end.setDate(end.getDate() + 30);
    setEndDate(end.toISOString().split('T')[0]);
  }, [fetchGoals]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError('');

    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description: description || null,
          targetReduction: parseFloat(targetReduction),
          baselineEmission: parseFloat(baselineEmission),
          period,
          startDate,
          endDate,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess('Goal created successfully!');
        setShowCreate(false);
        resetForm();
        fetchGoals();
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.error || 'Failed to create goal');
      }
    } catch {
      setError('Network error');
    }
    setCreating(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this goal?')) return;
    try {
      const res = await fetch(`/api/goals/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) fetchGoals();
    } catch { /* ignore */ }
  }

  async function handleUpdateStatus(id: string, status: string) {
    try {
      const res = await fetch(`/api/goals/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (data.success) fetchGoals();
    } catch { /* ignore */ }
  }

  function resetForm() {
    setTitle('');
    setDescription('');
    setTargetReduction('10');
    setBaselineEmission('100');
    setPeriod('monthly');
    setStartDate(new Date().toISOString().split('T')[0]);
    const end = new Date();
    end.setDate(end.getDate() + 30);
    setEndDate(end.toISOString().split('T')[0]);
  }

  const activeGoals = goals.filter((g) => g.status === 'active');
  const pastGoals = goals.filter((g) => g.status !== 'active');

  if (loading) {
    return <div className="loading-page"><span className="spinner-sm" /><span>Loading goals...</span></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-md">
        <div>
          <h1 className="page-title">Goals</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Set carbon reduction targets and track progress</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          + New Goal
        </button>
      </div>

      {success && (
        <div style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--accent)', padding: '12px 16px', borderRadius: 'var(--radius-md)', marginBottom: 20, fontWeight: 500 }}>
          {success}
        </div>
      )}
      {error && <div className="auth-error" style={{ marginBottom: 20 }}>{error}</div>}

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 16 }}>🎯 Active Goals ({activeGoals.length})</h2>
          <div className="goals-grid" style={{ marginBottom: 32 }}>
            {activeGoals.map((goal) => (
              <div key={goal.id} className="goal-card">
                <div className="goal-header">
                  <div>
                    <div className="goal-title">{goal.title}</div>
                    <div className="goal-meta">
                      <span>📅 {PERIOD_LABELS[goal.period]}</span>
                      <span>📉 {goal.targetReduction}% reduction</span>
                      <span>⚖️ {goal.baselineEmission} kg baseline</span>
                    </div>
                  </div>
                  <span className={`status-badge ${goal.status}`}>{goal.status}</span>
                </div>

                {goal.description && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                    {goal.description}
                  </p>
                )}

                <div style={{ marginBottom: 8 }}>
                  <div className="goal-progress-label">
                    <span style={{ color: 'var(--text-secondary)' }}>Progress</span>
                    <span className="goal-progress-value">{goal.progress}%</span>
                  </div>
                  <div className="progress-bar-bg">
                    <div
                      className={`progress-bar-fill ${!goal.isOnTrack ? 'warning' : ''}`}
                      style={{ width: `${Math.min(100, goal.progress)}%` }}
                    />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>Current: {goal.currentEmissions.toFixed(1)} kg</span>
                    <span>Target: {(goal.baselineEmission * (1 - goal.targetReduction / 100)).toFixed(1)} kg</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  <span>{new Date(goal.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} — {new Date(goal.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  <div className="flex gap-sm">
                    <button className="btn btn-sm btn-secondary" onClick={() => handleUpdateStatus(goal.id, 'completed')}>✓ Complete</button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(goal.id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Past Goals */}
      {pastGoals.length > 0 && (
        <>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 16 }}>📦 Past Goals ({pastGoals.length})</h2>
          <div className="goals-grid" style={{ marginBottom: 32 }}>
            {pastGoals.map((goal) => (
              <div key={goal.id} className="goal-card" style={{ opacity: 0.7 }}>
                <div className="goal-header">
                  <div>
                    <div className="goal-title">{goal.title}</div>
                    <div className="goal-meta">
                      <span>{PERIOD_LABELS[goal.period]}</span>
                      <span>{goal.targetReduction}% target</span>
                    </div>
                  </div>
                  <span className={`status-badge ${goal.status}`}>{goal.status}</span>
                </div>
                <div className="progress-bar-bg" style={{ marginTop: 8 }}>
                  <div className="progress-bar-fill" style={{ width: `${Math.min(100, goal.progress)}%` }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(goal.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Empty State */}
      {goals.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🎯</div>
          <p className="empty-text">No goals yet</p>
          <p className="empty-hint">Set your first carbon reduction goal to start tracking progress</p>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setShowCreate(true)}>
            Create Your First Goal
          </button>
        </div>
      )}

      {/* Create Goal Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setShowCreate(false); }}>
          <div className="modal-card">
            <div className="modal-title">🎯 New Goal</div>
            <div className="modal-subtitle">Set a carbon reduction target</div>

            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Goal Title</label>
                <input className="form-input" placeholder="e.g., Reduce transport emissions" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} />
              </div>

              <div className="form-group">
                <label className="form-label">Description (optional)</label>
                <textarea className="form-textarea" placeholder="Describe your goal..." value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Target Reduction (%)</label>
                  <input type="number" className="form-input" value={targetReduction} onChange={(e) => setTargetReduction(e.target.value)} min="1" max="100" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Baseline Emission (kg CO₂)</label>
                  <input type="number" className="form-input" value={baselineEmission} onChange={(e) => setBaselineEmission(e.target.value)} min="1" required />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Period</label>
                <select className="form-select" value={period} onChange={(e) => setPeriod(e.target.value)}>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input type="date" className="form-input" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input type="date" className="form-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
                </div>
              </div>

              <div className="flex gap-sm" style={{ marginTop: 8 }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={creating}>
                  {creating ? <><span className="spinner-sm" /> Creating...</> : 'Create Goal'}
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => { setShowCreate(false); resetForm(); }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
