'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface Factor {
  id: string;
  category: string;
  subcategory: string;
  label: string;
  factor: number;
  unit: string;
}

const CATEGORIES = [
  { value: 'transport', label: '🚗 Transportation' },
  { value: 'electricity', label: '⚡ Electricity' },
  { value: 'food', label: '🍽️ Food & Diet' },
  { value: 'waste', label: '🗑️ Waste' },
  { value: 'lifestyle', label: '🛍️ Lifestyle' },
];

export default function LogEmissionPage() {
  const router = useRouter();
  const [factors, setFactors] = useState<Factor[]>([]);
  const [category, setCategory] = useState('');
  const [selectedFactor, setSelectedFactor] = useState<Factor | null>(null);
  const [quantity, setQuantity] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/emissions/factors')
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setFactors(data.data);
      });
  }, []);

  const filteredFactors = factors.filter((f) => f.category === category);
  const subcategories = [...new Set(filteredFactors.map((f) => f.subcategory))];

  const co2Amount = selectedFactor && quantity
    ? Math.round(selectedFactor.factor * parseFloat(quantity) * 100) / 100
    : 0;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedFactor || !quantity || !date) return;

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/emissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedFactor.category,
          subcategory: selectedFactor.subcategory,
          quantity: parseFloat(quantity),
          unit: selectedFactor.unit,
          co2Amount,
          factorId: selectedFactor.id,
          notes: notes || null,
          date,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(`✅ Logged ${co2Amount} kg CO₂e. Well done for tracking!`);
        setQuantity('');
        setNotes('');
        setSelectedFactor(null);
        setCategory('');
        setTimeout(() => router.push('/dashboard'), 1500);
      } else {
        setError(data.error || 'Failed to log emission');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="page-title">Log Emission</h1>
      <p className="page-subtitle">Record a carbon emission activity</p>

      <div style={{ maxWidth: 640 }}>
        {success && (
          <div style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--accent)', padding: '14px 18px', borderRadius: 'var(--radius-md)', marginBottom: 20, fontWeight: 500 }}>
            {success}
          </div>
        )}
        {error && <div className="auth-error" style={{ marginBottom: 20 }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Category */}
          <div className="form-group">
            <label className="form-label">Category</label>
            <select
              className="form-select"
              value={category}
              onChange={(e) => { setCategory(e.target.value); setSelectedFactor(null); }}
              required
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          {/* Factor Selection */}
          {category && (
            <div className="form-group">
              <label className="form-label">Activity Type</label>
              {subcategories.map((sub) => (
                <div key={sub} style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'capitalize', marginBottom: 4, fontWeight: 600 }}>
                    {sub}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {filteredFactors.filter((f) => f.subcategory === sub).map((f) => (
                      <label
                        key={f.id}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                          border: `1px solid ${selectedFactor?.id === f.id ? 'var(--accent)' : 'var(--border)'}`,
                          background: selectedFactor?.id === f.id ? 'var(--accent-glow)' : 'var(--bg-input)',
                          cursor: 'pointer', fontSize: '0.88rem', transition: 'all 0.2s',
                        }}
                      >
                        <input
                          type="radio"
                          name="factor"
                          checked={selectedFactor?.id === f.id}
                          onChange={() => setSelectedFactor(f)}
                          style={{ accentColor: 'var(--accent)' }}
                        />
                        <span style={{ flex: 1 }}>{f.label}</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {f.factor} kg CO₂/{f.unit}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Quantity & Date */}
          {selectedFactor && (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Quantity ({selectedFactor.unit})</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder={`Enter ${selectedFactor.unit}`}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    min="0.01"
                    step="0.01"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input
                    type="date"
                    className="form-input"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* CO2 Preview */}
              {co2Amount > 0 && (
                <div className="card" style={{ background: 'var(--accent-glow)', borderColor: 'var(--border-accent)', textAlign: 'center' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>Estimated CO₂ Emission</div>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent)' }}>
                    {co2Amount} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>kg CO₂e</span>
                  </div>
                </div>
              )}

              {/* Notes */}
              <div className="form-group">
                <label className="form-label">Notes (optional)</label>
                <textarea
                  className="form-textarea"
                  placeholder="Add any notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  maxLength={500}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-full" disabled={loading || !co2Amount}>
                {loading ? <><span className="spinner-sm" /> Logging...</> : `Log ${co2Amount} kg CO₂e`}
              </button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
