'use client';

import { useEffect, useState } from 'react';

interface OffsetProject {
  id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  imageUrl: string | null;
  url: string;
  pricePerTon: number;
  provider: string;
  rating: number;
}

const CATEGORY_ICONS: Record<string, string> = {
  reforestation: '🌳',
  renewable: '⚡',
  ocean: '🌊',
  community: '🤝',
};

const CATEGORY_LABELS: Record<string, string> = {
  reforestation: 'Reforestation',
  renewable: 'Renewable Energy',
  ocean: 'Ocean Restoration',
  community: 'Community Projects',
};

function StarRating({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.3;
  return (
    <span className="offset-rating">
      {'★'.repeat(full)}{hasHalf ? '½' : ''}
      <span style={{ color: 'var(--text-muted)', marginLeft: 2 }}>{rating.toFixed(1)}</span>
    </span>
  );
}

export default function OffsetsPage() {
  const [projects, setProjects] = useState<OffsetProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetch('/api/offsets')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setProjects(data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const categories = ['all', ...new Set(projects.map((p) => p.category))];
  const filtered = filter === 'all' ? projects : projects.filter((p) => p.category === filter);

  if (loading) {
    return <div className="loading-page"><span className="spinner-sm" /><span>Loading offset projects...</span></div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-md">
        <div>
          <h1 className="page-title">Offset Projects</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Browse verified carbon offset projects from around the world
          </p>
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
            {cat === 'all' ? '🌍 All Projects' : `${CATEGORY_ICONS[cat] || ''} ${CATEGORY_LABELS[cat] || cat}`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🌱</div>
          <p className="empty-text">No projects found</p>
          <p className="empty-hint">Try selecting a different category</p>
        </div>
      ) : (
        <div className="offset-grid">
          {filtered.map((project) => (
            <div key={project.id} className="offset-card">
              {/* Category Banner */}
              <div style={{
                padding: '16px 24px',
                background: project.category === 'reforestation' ? 'rgba(16,185,129,0.06)'
                  : project.category === 'renewable' ? 'rgba(245,158,11,0.06)'
                  : project.category === 'ocean' ? 'rgba(6,182,212,0.06)'
                  : 'rgba(139,92,246,0.06)',
                borderBottom: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
                <div className={`offset-category-icon ${project.category}`}>
                  {CATEGORY_ICONS[project.category]}
                </div>
                <div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
                    {CATEGORY_LABELS[project.category] || project.category}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    📍 {project.location}
                  </div>
                </div>
              </div>

              <div className="offset-card-body">
                <div className="offset-title">{project.name}</div>
                <div className="offset-desc">{project.description}</div>

                <div className="offset-meta">
                  <span className="offset-meta-item">🏢 {project.provider}</span>
                  <span className="offset-meta-item">📍 {project.location}</span>
                </div>

                <div className="offset-footer">
                  <div className="offset-price">
                    ${project.pricePerTon} <span>/ tonne CO₂</span>
                  </div>
                  <StarRating rating={project.rating} />
                </div>

                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm btn-full"
                  style={{ marginTop: 4 }}
                >
                  Learn More →
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
