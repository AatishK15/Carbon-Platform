'use client';

import { useEffect, useState, useCallback } from 'react';

interface Emission {
  id: string;
  category: string;
  subcategory: string;
  quantity: number;
  unit: string;
  co2Amount: number;
  notes: string | null;
  date: string;
}

interface PageData {
  items: Emission[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

const CATEGORY_ICONS: Record<string, string> = {
  transport: '🚗', electricity: '⚡', food: '🍽️', waste: '🗑️', lifestyle: '🛍️',
};

export default function HistoryPage() {
  const [data, setData] = useState<PageData | null>(null);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      pageSize: '15',
      sortBy,
      sortOrder,
    });
    if (category) params.set('category', category);

    try {
      const res = await fetch(`/api/emissions?${params}`);
      const json = await res.json();
      if (json.success) setData(json.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, [page, category, sortBy, sortOrder]);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function handleDelete(id: string) {
    if (!confirm('Delete this emission entry?')) return;
    const res = await fetch(`/api/emissions/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) fetchData();
  }

  function toggleSort(field: string) {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
    setPage(1);
  }

  const sortArrow = (field: string) =>
    sortBy === field ? (sortOrder === 'desc' ? ' ↓' : ' ↑') : '';

  return (
    <div>
      <div className="flex items-center justify-between mb-md">
        <div>
          <h1 className="page-title">Emission History</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            {data ? `${data.total} total entries` : 'Loading...'}
          </p>
        </div>
        <div className="flex gap-sm">
          <select
            className="form-select"
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            style={{ minWidth: 140 }}
          >
            <option value="">All Categories</option>
            <option value="transport">🚗 Transport</option>
            <option value="electricity">⚡ Electricity</option>
            <option value="food">🍽️ Food</option>
            <option value="waste">🗑️ Waste</option>
            <option value="lifestyle">🛍️ Lifestyle</option>
          </select>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {loading ? (
          <div className="loading-page" style={{ minHeight: 200 }}>
            <span className="spinner-sm" /><span>Loading...</span>
          </div>
        ) : !data || data.items.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <p className="empty-text">No emissions logged yet</p>
            <p className="empty-hint">Start by logging your first emission</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort('date')} style={{ cursor: 'pointer' }}>
                    Date{sortArrow('date')}
                  </th>
                  <th onClick={() => toggleSort('category')} style={{ cursor: 'pointer' }}>
                    Category{sortArrow('category')}
                  </th>
                  <th>Activity</th>
                  <th>Quantity</th>
                  <th onClick={() => toggleSort('co2Amount')} style={{ cursor: 'pointer' }}>
                    CO₂e{sortArrow('co2Amount')}
                  </th>
                  <th>Notes</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((emission) => (
                  <tr key={emission.id}>
                    <td>{new Date(emission.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td>
                      <span className={`category-badge ${emission.category}`}>
                        {CATEGORY_ICONS[emission.category]} {emission.category}
                      </span>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{emission.subcategory}</td>
                    <td>{emission.quantity} {emission.unit}</td>
                    <td style={{ fontWeight: 600 }}>{emission.co2Amount.toFixed(2)} kg</td>
                    <td style={{ color: 'var(--text-muted)', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {emission.notes || '—'}
                    </td>
                    <td>
                      <button
                        onClick={() => handleDelete(emission.id)}
                        className="btn btn-danger btn-sm"
                        style={{ padding: '4px 10px' }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
          >
            ← Prev
          </button>
          {Array.from({ length: Math.min(data.totalPages, 7) }, (_, i) => {
            const p = i + 1;
            return (
              <button
                key={p}
                className={`page-btn ${page === p ? 'active' : ''}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            );
          })}
          <button
            className="page-btn"
            onClick={() => setPage(page + 1)}
            disabled={page >= data.totalPages}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
