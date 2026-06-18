import Link from 'next/link';

export default function Home() {
  return (
    <>
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="landing-nav-inner">
          <div className="flex items-center gap-sm">
            <span style={{ fontSize: '1.5rem' }}>🌿</span>
            <span style={{ fontWeight: 700, fontSize: '1.1rem', background: 'linear-gradient(135deg, #10b981, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              CarbonTrack
            </span>
          </div>
          <div className="flex gap-md">
            <Link href="/login" className="btn btn-secondary btn-sm">Log In</Link>
            <Link href="/register" className="btn btn-primary btn-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <div className="landing-badge">🌍 Track · Reduce · Offset</div>
        <h1 className="landing-title">
          <span className="gradient-text" style={{ background: 'linear-gradient(135deg, #10b981, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Carbon Footprint
          </span>
          <br />Tracker
        </h1>
        <p className="landing-subtitle">
          Log your daily activities, visualize your carbon footprint, and get AI-powered
          recommendations to reduce your environmental impact.
        </p>
        <div className="landing-cta-group">
          <Link href="/register" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
            Start Tracking — It&apos;s Free
          </Link>
          <Link href="/login" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: '1rem' }}>
            Sign In
          </Link>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20, maxWidth: 800, margin: '60px auto 0', width: '100%' }}>
          {[
            { value: '5', label: 'Categories' },
            { value: '52+', label: 'Emission Factors' },
            { value: '10', label: 'Challenges' },
            { value: '100%', label: 'Free' },
          ].map((s) => (
            <div key={s.label} className="stat-card" style={{ textAlign: 'center' }}>
              <div className="stat-value" style={{ background: 'linear-gradient(135deg, #10b981, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <h2 className="text-center" style={{ fontSize: '2rem', fontWeight: 800 }}>
          Everything you need to go green
        </h2>
        <div className="features-grid">
          {[
            { icon: '📊', title: 'Dashboard Analytics', desc: 'Beautiful charts and summaries showing your emissions by category, trends over time, and daily averages.' },
            { icon: '📝', title: 'Easy Logging', desc: 'Log emissions across transport, electricity, food, waste, and lifestyle with pre-loaded emission factors.' },
            { icon: '🎯', title: 'Goals & Challenges', desc: 'Set reduction goals and join community challenges to stay motivated and earn achievement points.' },
            { icon: '🧠', title: 'AI Insights', desc: 'Get smart recommendations based on your emission patterns — trend analysis, anomaly detection, and tips.' },
            { icon: '🏆', title: 'Leaderboard', desc: 'Compare your progress with others, climb the leaderboard, and unlock badges for your achievements.' },
            { icon: '🌱', title: 'Offset Projects', desc: 'Browse verified carbon offset projects — reforestation, renewable energy, ocean restoration, and more.' },
          ].map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <div className="feature-title">{f.title}</div>
              <div className="feature-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border)', padding: '40px 24px', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
          🌿 CarbonTrack — Track your carbon footprint, one day at a time.
        </p>
      </footer>
    </>
  );
}
