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

const CATEGORY_ICONS: Record<string, string> = {
  transport: '🚗', electricity: '⚡', food: '🍽️', waste: '🗑️', lifestyle: '🛍️',
};

export default function ReportsPage() {
  const [emissions, setEmissions] = useState<Emission[]>([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Filter state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [category, setCategory] = useState('');

  // Set defaults on mount
  useEffect(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(start.getDate() - 30);
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  }, []);

  const fetchReport = useCallback(async () => {
    if (!startDate || !endDate) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      if (category) params.set('category', category);

      const res = await fetch(`/api/reports?${params}`);
      const data = await res.json();
      if (data.success) setEmissions(data.data);
    } catch { /* ignore */ }
    setLoading(false);
  }, [startDate, endDate, category]);

  useEffect(() => {
    if (startDate && endDate) fetchReport();
  }, [fetchReport, startDate, endDate]);

  // Computed stats
  const totalCO2 = emissions.reduce((sum, e) => sum + e.co2Amount, 0);
  const categoryBreakdown: Record<string, number> = {};
  emissions.forEach((e) => {
    categoryBreakdown[e.category] = (categoryBreakdown[e.category] || 0) + e.co2Amount;
  });
  const uniqueDays = new Set(emissions.map((e) => new Date(e.date).toISOString().split('T')[0])).size;
  const dailyAvg = uniqueDays > 0 ? totalCO2 / uniqueDays : 0;

  async function exportCSV() {
    setExporting(true);
    try {
      const Papa = (await import('papaparse')).default;
      const csvData = emissions.map((e) => ({
        Date: new Date(e.date).toLocaleDateString('en-US'),
        Category: e.category,
        Subcategory: e.subcategory,
        Quantity: e.quantity,
        Unit: e.unit,
        'CO2 (kg)': e.co2Amount,
        Notes: e.notes || '',
      }));
      const csv = Papa.unparse(csvData);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `carbon-report-${startDate}-to-${endDate}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Failed to export CSV');
    }
    setExporting(false);
  }

  async function exportPDF() {
    setExporting(true);
    try {
      const { jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');

      const doc = new jsPDF();

      // Title
      doc.setFontSize(18);
      doc.text('Carbon Emission Report', 14, 22);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Period: ${startDate} to ${endDate}`, 14, 30);
      doc.text(`Total: ${totalCO2.toFixed(2)} kg CO₂e | Entries: ${emissions.length} | Daily Avg: ${dailyAvg.toFixed(2)} kg`, 14, 36);

      // Table
      autoTable(doc, {
        startY: 44,
        head: [['Date', 'Category', 'Activity', 'Qty', 'Unit', 'CO₂ (kg)']],
        body: emissions.map((e) => [
          new Date(e.date).toLocaleDateString('en-US'),
          e.category,
          e.subcategory,
          String(e.quantity),
          e.unit,
          e.co2Amount.toFixed(2),
        ]),
        styles: { fontSize: 8 },
        headStyles: { fillColor: [16, 185, 129] },
      });

      doc.save(`carbon-report-${startDate}-to-${endDate}.pdf`);
    } catch {
      alert('Failed to export PDF');
    }
    setExporting(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-md">
        <div>
          <h1 className="page-title">Reports</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            Generate and export your emission reports
          </p>
        </div>
        <div className="export-buttons">
          <button
            className="btn btn-secondary btn-sm"
            onClick={exportCSV}
            disabled={exporting || emissions.length === 0}
          >
            📥 Export CSV
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={exportPDF}
            disabled={exporting || emissions.length === 0}
          >
            📄 Export PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="report-filters">
        <div className="form-group">
          <label className="form-label">Start Date</label>
          <input
            type="date"
            className="form-input"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">End Date</label>
          <input
            type="date"
            className="form-input"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Category</label>
          <select
            className="form-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            <option value="transport">🚗 Transport</option>
            <option value="electricity">⚡ Electricity</option>
            <option value="food">🍽️ Food</option>
            <option value="waste">🗑️ Waste</option>
            <option value="lifestyle">🛍️ Lifestyle</option>
          </select>
        </div>
        <button className="btn btn-primary btn-sm" onClick={fetchReport} disabled={loading}>
          {loading ? <><span className="spinner-sm" /> Loading...</> : '🔍 Generate'}
        </button>
      </div>

      {/* Summary Stats */}
      {emissions.length > 0 && (
        <div className="report-summary">
          <div className="stat-card" style={{ textAlign: 'center' }}>
            <div className="stat-label">Total Emissions</div>
            <div className="stat-value" style={{ fontSize: '1.4rem' }}>{totalCO2.toFixed(1)}</div>
            <div className="stat-label">kg CO₂e</div>
          </div>
          <div className="stat-card" style={{ textAlign: 'center' }}>
            <div className="stat-label">Total Entries</div>
            <div className="stat-value" style={{ fontSize: '1.4rem' }}>{emissions.length}</div>
            <div className="stat-label">records</div>
          </div>
          <div className="stat-card" style={{ textAlign: 'center' }}>
            <div className="stat-label">Daily Average</div>
            <div className="stat-value" style={{ fontSize: '1.4rem' }}>{dailyAvg.toFixed(1)}</div>
            <div className="stat-label">kg CO₂e / day</div>
          </div>
          <div className="stat-card" style={{ textAlign: 'center' }}>
            <div className="stat-label">Top Category</div>
            <div className="stat-value" style={{ fontSize: '1.4rem' }}>
              {Object.entries(categoryBreakdown).sort(([, a], [, b]) => b - a)[0]?.[0] || '—'}
            </div>
            <div className="stat-label">
              {Object.entries(categoryBreakdown).sort(([, a], [, b]) => b - a)[0]
                ? `${Object.entries(categoryBreakdown).sort(([, a], [, b]) => b - a)[0][1].toFixed(1)} kg`
                : ''}
            </div>
          </div>
        </div>
      )}

      {/* Category Breakdown */}
      {Object.keys(categoryBreakdown).length > 0 && (
        <div className="card" style={{ marginBottom: 24, padding: 20 }}>
          <div className="chart-title" style={{ marginBottom: 12 }}>Category Breakdown</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {Object.entries(categoryBreakdown)
              .sort(([, a], [, b]) => b - a)
              .map(([cat, amount]) => {
                const pct = totalCO2 > 0 ? (amount / totalCO2) * 100 : 0;
                return (
                  <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ width: 100, fontSize: '0.85rem', textTransform: 'capitalize' }}>
                      {CATEGORY_ICONS[cat]} {cat}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div className="progress-bar-bg" style={{ height: 6 }}>
                        <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                    <span style={{ width: 80, textAlign: 'right', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {amount.toFixed(1)} kg
                    </span>
                    <span style={{ width: 40, textAlign: 'right', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Data Table */}
      {loading ? (
        <div className="loading-page" style={{ minHeight: 200 }}>
          <span className="spinner-sm" /><span>Loading report data...</span>
        </div>
      ) : emissions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📄</div>
          <p className="empty-text">No data for this period</p>
          <p className="empty-hint">Try adjusting your date range or category filter</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Activity</th>
                  <th>Quantity</th>
                  <th>CO₂e</th>
                  <th>Notes</th>
                </tr>
              </thead>
              <tbody>
                {emissions.slice(0, 100).map((e) => (
                  <tr key={e.id}>
                    <td>{new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td>
                      <span className={`category-badge ${e.category}`}>
                        {CATEGORY_ICONS[e.category]} {e.category}
                      </span>
                    </td>
                    <td style={{ textTransform: 'capitalize' }}>{e.subcategory}</td>
                    <td>{e.quantity} {e.unit}</td>
                    <td style={{ fontWeight: 600 }}>{e.co2Amount.toFixed(2)} kg</td>
                    <td style={{ color: 'var(--text-muted)', maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {e.notes || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {emissions.length > 100 && (
            <div style={{ padding: '12px 16px', textAlign: 'center', fontSize: '0.82rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)' }}>
              Showing 100 of {emissions.length} entries. Export to see all data.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
