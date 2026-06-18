'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

interface User {
  id: string;
  name: string;
  email: string;
  points: number;
  streak: number;
  totalEmissions: number;
}

const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: '📊' },
      { href: '/dashboard/log', label: 'Log Emission', icon: '➕' },
      { href: '/dashboard/history', label: 'History', icon: '📋' },
    ],
  },
  {
    label: 'Goals & Community',
    items: [
      { href: '/dashboard/goals', label: 'Goals', icon: '🎯' },
      { href: '/dashboard/challenges', label: 'Challenges', icon: '⚡' },
      { href: '/dashboard/leaderboard', label: 'Leaderboard', icon: '🏆' },
    ],
  },
  {
    label: 'Tools',
    items: [
      { href: '/dashboard/offsets', label: 'Offset Projects', icon: '🌱' },
      { href: '/dashboard/tips', label: 'Tips', icon: '💡' },
      { href: '/dashboard/reports', label: 'Reports', icon: '📄' },
    ],
  },
  {
    label: 'Account',
    items: [
      { href: '/dashboard/profile', label: 'Profile', icon: '👤' },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((s) => s.items);

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => {
        if (data.success && data.data?.user) setUser(data.data.user);
        else router.push('/login');
      })
      .catch(() => router.push('/login'));
  }, [router]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  if (!user) {
    return (
      <div className="loading-page">
        <span className="spinner-sm" />
        <span>Loading...</span>
      </div>
    );
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span className="sidebar-logo-icon">🌿</span>
          <span className="sidebar-logo-text">CarbonTrack</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label}>
              <div className="sidebar-section">{section.label}</div>
              {section.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`sidebar-link ${pathname === item.href ? 'active' : ''}`}
                >
                  <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{user.name.charAt(0).toUpperCase()}</div>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <div className="sidebar-name">{user.name}</div>
              <div className="sidebar-email">{user.email}</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="btn btn-secondary btn-sm btn-full"
            style={{ marginTop: 12 }}
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-title">
            {ALL_NAV_ITEMS.find((n) => n.href === pathname)?.label || 'Dashboard'}
          </div>
          <div className="topbar-actions">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              🔥 {user.streak} day streak
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--accent)' }}>
              ⭐ {user.points} pts
            </div>
          </div>
        </header>
        <main className="page-content animate-in">
          {children}
        </main>
      </div>
    </div>
  );
}
