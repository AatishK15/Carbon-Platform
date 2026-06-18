'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts';

interface Summary {
  totalEmissions: number;
  periodEmissions: number;
  previousPeriodEmissions: number;
  changePercent: number;
  dailyAverage: number;
  categoryBreakdown: { category: string; amount: number; percentage: number; color: string }[];
  periodData: { label: string; date: string; amount: number }[];
}

interface Insight {
  type: string;
  title: string;
  description: string;
  severity: string;
  icon: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  transport: 'Transport', electricity: 'Electricity', food: 'Food', waste: 'Waste', lifestyle: 'Lifestyle',
};

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [period, setPeriod] = useState('30d');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch(`/api/emissions/summary?period=${period}`).then((r) => r.json()),
      fetch('/api/insights').then((r) => r.json()),
    ]).then(([summaryData, insightsData]) => {
      if (summaryData.success) setSummary(summaryData.data);
      if (insightsData.success) setInsights(insightsData.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [period]);

  if (loading || !summary) {
    return <div className="loading-page"><span className="spinner-sm" /><span>Loading dashboard...</span></div>;
  }

  const changeDir = summary.changePercent > 0 ? 'negative' : 'positive';
  const changeSign = summary.changePercent > 0 ? '+' : '';

  return (
    <div>
      {/* Period Selector */}
      <div className="flex items-center justify-between mb-md">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Your carbon footprint at a glance</p>
        </div>
        <div className="flex gap-sm">
          {['7d', '30d', '90d', '1y'].map((p) => (
            <button
              key={p}
              className={`btn btn-sm ${period === p ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setPeriod(p)}
            >
              {p === '7d' ? '7 Days' : p === '30d' ? '30 Days' : p === '90d' ? '90 Days' : '1 Year'}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Emissions</div>
          <div className="stat-value">{(summary.totalEmissions / 1000).toFixed(2)}</div>
          <div className="stat-label">tonnes CO₂e</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">This Period</div>
          <div className="stat-value">{summary.periodEmissions.toFixed(1)}</div>
          <div className={`stat-change ${changeDir}`}>
            {changeSign}{summary.changePercent.toFixed(1)}% vs previous
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Daily Average</div>
          <div className="stat-value">{summary.dailyAverage.toFixed(1)}</div>
          <div className="stat-label">kg CO₂e / day</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Quick Action</div>
          <Link href="/dashboard/log" className="btn btn-primary btn-sm btn-full" style={{ marginTop: 8 }}>
            ➕ Log Emission
          </Link>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Emissions Over Time */}
        <div className="chart-card">
          <div className="chart-title">Emissions Over Time (kg CO₂e)</div>
          {summary.periodData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={summary.periodData}>
                <XAxis dataKey="label" tick={{ fill: '#5a6478', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#5a6478', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1a1e28', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#e8ecf4' }}
                  labelStyle={{ color: '#8a94a8' }}
                />
                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state"><div className="empty-icon">📊</div><p>No data for this period</p></div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="chart-card">
          <div className="chart-title">By Category</div>
          {summary.categoryBreakdown.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={summary.categoryBreakdown}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%" cy="50%"
                    innerRadius={50} outerRadius={80}
                    paddingAngle={3}
                  >
                    {summary.categoryBreakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1a1e28', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#e8ecf4' }}
                    formatter={((value: unknown) => `${Number(value).toFixed(1)} kg`) as never}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {summary.categoryBreakdown.map((cat) => (
                  <div key={cat.category} className="flex items-center justify-between" style={{ fontSize: '0.85rem' }}>
                    <div className="flex items-center gap-sm">
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: cat.color, display: 'inline-block' }} />
                      {CATEGORY_LABELS[cat.category] || cat.category}
                    </div>
                    <span style={{ color: 'var(--text-secondary)' }}>{cat.percentage.toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="empty-state"><div className="empty-icon">🥧</div><p>No data yet</p></div>
          )}
        </div>
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div style={{ marginTop: 8 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>🧠 AI Insights</h2>
          <div className="insights-grid">
            {insights.slice(0, 4).map((insight, i) => (
              <div key={i} className={`insight-card ${insight.severity}`}>
                <div className="insight-icon">
                  {insight.severity === 'success' ? '✅' : insight.severity === 'warning' ? '⚠️' : insight.severity === 'danger' ? '🔴' : 'ℹ️'}
                </div>
                <div>
                  <div className="insight-title">{insight.title}</div>
                  <div className="insight-desc">{insight.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
