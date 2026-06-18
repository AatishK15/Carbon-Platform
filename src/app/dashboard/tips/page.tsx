'use client';

import { useEffect, useState } from 'react';

interface Tip {
  id: string;
  category: string;
  title: string;
  content: string;
  impact: string;
  potentialSaving: number;
}

const CATEGORY_ICONS: Record<string, string> = {
  transport: '🚗', electricity: '⚡', food: '🍽️', waste: '🗑️', lifestyle: '🛍️',
};

const CATEGORY_LABELS: Record<string, string> = {
  transport: 'Transport', electricity: 'Electricity', food: 'Food', waste: 'Waste', lifestyle: 'Lifestyle',
};

const IMPACT_ICONS: Record<string, string> = {
  high: '🟢', medium: '🟡', low: '🟣',
};

export default function TipsPage() {
  const [tips, setTips] = useState<Tip[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [impactFilter, setImpactFilter] = useState('all');

  useEffect(() => {
    fetch('/api/recommendations')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setTips(data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const categories = ['all', ...new Set(tips.map((t) => t.category))];
  let filtered = filter === 'all' ? tips : tips.filter((t) => t.category === filter);
  if (impactFilter !== 'all') filtered = filtered.filter((t) => t.impact === impactFilter);

  const totalSavings = filtered.reduce((sum, t) => sum + t.potentialSaving, 0);

  if (loading) {
    return <div className="loading-page"><span className="spinner-sm" /><span>Loading tips...</span></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-md">
        <div>
          <h1 className="page-title">Tips & Recommendations</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Personalized tips to reduce your carbon footprint
          </p>
        </div>
        <div className="stat-card card-sm" style={{ textAlign: 'center', padding: '10px 20px' }}>
          <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--accent)' }}>
            {(totalSavings / 1000).toFixed(1)}t
          </div>
          <div className="stat-label">Potential Savings/yr</div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <div className="tab-filter">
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
        <div className="tab-filter">
          {['all', 'high', 'medium', 'low'].map((impact) => (
            <button
              key={impact}
              className={`tab-btn ${impactFilter === impact ? 'active' : ''}`}
              onClick={() => setImpactFilter(impact)}
            >
              {impact === 'all' ? '📊 All Impact' : `${IMPACT_ICONS[impact]} ${impact.charAt(0).toUpperCase() + impact.slice(1)}`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">💡</div>
          <p className="empty-text">No tips found</p>
          <p className="empty-hint">Try changing your filter criteria</p>
        </div>
      ) : (
        <div className="tips-grid">
          {filtered.map((tip) => (
            <div key={tip.id} className="tip-card">
              <div className="tip-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: '1.5rem' }}>{CATEGORY_ICONS[tip.category] || '💡'}</span>
                  <div>
                    <div className="tip-title">{tip.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'capitalize' }}>
                      {CATEGORY_LABELS[tip.category] || tip.category}
                    </div>
                  </div>
                </div>
                <span className={`impact-badge ${tip.impact}`}>
                  {tip.impact}
                </span>
              </div>

              <div className="tip-content">{tip.content}</div>

              <div className="tip-footer">
                <div className="tip-saving">
                  🌿 Save up to {tip.potentialSaving >= 1000
                    ? `${(tip.potentialSaving / 1000).toFixed(1)}t`
                    : `${tip.potentialSaving} kg`} CO₂/yr
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      {filtered.length > 0 && (
        <div className="card" style={{ marginTop: 24, textAlign: 'center' }}>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
            By following all {filtered.length} tips, you could save up to
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--accent)' }}>
            {totalSavings >= 1000
              ? `${(totalSavings / 1000).toFixed(1)} tonnes`
              : `${totalSavings} kg`} CO₂ per year
          </div>
        </div>
      )}
    </div>
  );
}
