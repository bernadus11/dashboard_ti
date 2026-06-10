import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { format, isToday } from 'date-fns';

/* ─── Avatar helpers ──────────────────────────────────────────── */
const AVATAR_COLORS = [
  { bg: '#dbeafe', text: '#1d4ed8' }, // blue
  { bg: '#d1fae5', text: '#065f46' }, // green
  { bg: '#ede9fe', text: '#5b21b6' }, // purple
  { bg: '#fef3c7', text: '#92400e' }, // amber
  { bg: '#fce7f3', text: '#9d174d' }, // pink
  { bg: '#cffafe', text: '#0e7490' }, // cyan
];

function getInitials(email = '') {
  const local = email.split('@')[0];
  const parts = local.split(/[._-]/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return local.slice(0, 2).toUpperCase();
}

function getAvatarColor(email = '') {
  let hash = 0;
  for (let i = 0; i < email.length; i++) hash = email.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getRoleBadge(email = '') {
  if (email.includes('admin') || email.endsWith('@company.com')) {
    return { label: 'Admin', style: styles.badgeAdmin };
  }
  return { label: 'User', style: styles.badgeUser };
}

/* ─── Styles object (matches your dark-sidebar dashboard theme) ─ */
const styles = {
  /* Page wrapper */
  page: {
    padding: '0',
    background: '#f8fafc',
    minHeight: '100%',
  },

  /* Header */
  headerRow: {
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.35rem',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 4px',
  },
  subtitle: {
    fontSize: '0.875rem',
    color: '#64748b',
    margin: 0,
  },

  /* Stats bar */
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '14px',
    marginBottom: '1.5rem',
  },
  statCard: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '1rem 1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  statIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    fontSize: '1.1rem',
  },
  statIconBlue:   { background: '#dbeafe', color: '#1d4ed8' },
  statIconGreen:  { background: '#d1fae5', color: '#065f46' },
  statIconPurple: { background: '#ede9fe', color: '#5b21b6' },
  statLabel: {
    fontSize: '0.75rem',
    color: '#64748b',
    margin: '0 0 2px',
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  statValue: {
    fontSize: '1.4rem',
    fontWeight: 700,
    color: '#0f172a',
    margin: 0,
    lineHeight: 1,
  },

  /* Table card */
  tableCard: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '14px',
    overflow: 'hidden',
  },
  toolbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 16px',
    borderBottom: '1px solid #f1f5f9',
    gap: '12px',
  },
  searchWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '7px 12px',
    flex: 1,
    maxWidth: '300px',
  },
  searchIcon: {
    fontSize: '1rem',
    color: '#94a3b8',
    flexShrink: 0,
  },
  searchInput: {
    border: 'none',
    background: 'transparent',
    outline: 'none',
    fontSize: '0.875rem',
    color: '#0f172a',
    width: '100%',
  },
  countBadge: {
    fontSize: '0.75rem',
    color: '#64748b',
    background: '#f1f5f9',
    border: '1px solid #e2e8f0',
    borderRadius: '20px',
    padding: '4px 10px',
    whiteSpace: 'nowrap',
    fontWeight: 500,
  },

  /* Table head */
  thead: {
    display: 'grid',
    gridTemplateColumns: '3rem 1fr 160px 90px',
    padding: '8px 16px',
    background: '#f8fafc',
    borderBottom: '1px solid #f1f5f9',
  },
  th: {
    fontSize: '0.7rem',
    fontWeight: 600,
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    alignSelf: 'center',
  },

  /* Row */
  row: {
    display: 'grid',
    gridTemplateColumns: '3rem 1fr 160px 90px',
    alignItems: 'center',
    padding: '13px 16px',
    borderBottom: '1px solid #f8fafc',
    transition: 'background 0.12s',
    cursor: 'default',
  },
  rowLast: {
    borderBottom: 'none',
  },

  /* Avatar */
  avatar: {
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.7rem',
    fontWeight: 700,
    flexShrink: 0,
    letterSpacing: '0.03em',
  },

  /* Email cell */
  emailWrap: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1px',
  },
  email: {
    fontSize: '0.875rem',
    color: '#0f172a',
    fontFamily: 'ui-monospace, monospace',
    fontWeight: 500,
  },

  /* Date */
  date: {
    fontSize: '0.8rem',
    color: '#94a3b8',
  },

  /* Badges */
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.7rem',
    fontWeight: 600,
    padding: '3px 9px',
    borderRadius: '20px',
    letterSpacing: '0.02em',
  },
  badgeAdmin: {
    background: '#dbeafe',
    color: '#1d4ed8',
  },
  badgeUser: {
    background: '#f0fdf4',
    color: '#16a34a',
    border: '1px solid #bbf7d0',
  },
  badgeDot: {
    width: '5px',
    height: '5px',
    borderRadius: '50%',
    background: 'currentColor',
  },

  /* Footer */
  footer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 16px',
    borderTop: '1px solid #f1f5f9',
    background: '#f8fafc',
  },
  footerText: {
    fontSize: '0.75rem',
    color: '#94a3b8',
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
  },

  /* States */
  stateBox: {
    padding: '3rem',
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: '0.875rem',
  },
  errorBox: {
    background: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '10px',
    padding: '12px 16px',
    color: '#dc2626',
    fontSize: '0.875rem',
    marginBottom: '1rem',
  },
};

/* ─── Stat Card component ──────────────────────────────────────── */
function StatCard({ icon, label, value, iconStyle }) {
  return (
    <div style={styles.statCard}>
      <div style={{ ...styles.statIcon, ...iconStyle }}>{icon}</div>
      <div>
        <p style={styles.statLabel}>{label}</p>
        <p style={styles.statValue}>{value}</p>
      </div>
    </div>
  );
}

/* ─── Main component ───────────────────────────────────────────── */
export default function Users() {
  const [users, setUsers]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);
  const [search, setSearch]   = useState('');
  const [hoveredId, setHoveredId] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_auth')
        .select('id,email,created_at')
        .order('created_at', { ascending: false });

      if (error) {
        const missingView = error.message?.includes("Could not find the table 'public.user_auth'");
        if (missingView) {
          const fallback = await supabase
            .from('profiles')
            .select('id,email,created_at')
            .order('created_at', { ascending: false });
          if (fallback.error) setError(fallback.error.message);
          else setUsers(fallback.data || []);
        } else {
          setError(error.message);
        }
      } else {
        setUsers(data || []);
      }
      setLoading(false);
    };

    fetchUsers();
  }, []);

  /* Derived stats */
  const joinedToday  = users.filter(u => isToday(new Date(u.created_at))).length;
  const adminCount   = users.filter(u => getRoleBadge(u.email).label === 'Admin').length;

  /* Filtered list */
  const filtered = users.filter(u =>
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.headerRow}>
        <h2 style={styles.title}>User directory</h2>
        <p style={styles.subtitle}>Active website users loaded directly from Supabase.</p>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid} className="users-stats-grid">
        <StatCard
          icon="👥"
          label="Total Users"
          value={users.length}
          iconStyle={styles.statIconBlue}
        />
        <StatCard
          icon="🆕"
          label="Joined Today"
          value={joinedToday}
          iconStyle={styles.statIconGreen}
        />
        <StatCard
          icon="🛡️"
          label="Admin Accounts"
          value={adminCount}
          iconStyle={styles.statIconPurple}
        />
      </div>

      {/* Error */}
      {error && <div style={styles.errorBox}>⚠️ {error}</div>}

      {/* Table card */}
      <div style={styles.tableCard}>
        {/* Toolbar */}
        <div style={styles.toolbar}>
          <div style={styles.searchWrap}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              style={styles.searchInput}
              placeholder="Search by email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <span style={styles.countBadge}>
            {filtered.length} user{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Table head — hidden on mobile via CSS */}
        <div style={styles.thead} className="users-table-head">
          <div style={styles.th}></div>
          <div style={styles.th}>Email</div>
          <div style={styles.th}>Joined</div>
          <div style={styles.th}>Role</div>
        </div>

        {/* Rows */}
        {loading ? (
          <div style={styles.stateBox}>Loading users…</div>
        ) : filtered.length === 0 ? (
          <div style={styles.stateBox}>
            {search ? `No users matching "${search}"` : 'No users found yet.'}
          </div>
        ) : (
          filtered.map((user, i) => {
            const initials   = getInitials(user.email);
            const avColor    = getAvatarColor(user.email);
            const { label, style: badgeStyle } = getRoleBadge(user.email);
            const isLast     = i === filtered.length - 1;
            const isHovered  = hoveredId === user.id;

            return (
              <div
                key={user.id}
                style={{
                  ...styles.row,
                  ...(isLast ? styles.rowLast : {}),
                  background: isHovered ? '#f8fafc' : '#ffffff',
                }}
                className="users-table-row"
                onMouseEnter={() => setHoveredId(user.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                {/* Avatar */}
                <div style={{ ...styles.avatar, background: avColor.bg, color: avColor.text }}>
                  {initials}
                </div>

                {/* Email */}
                <div style={styles.emailWrap}>
                  <span style={styles.email}>{user.email}</span>
                </div>

                {/* Date */}
                <div style={styles.date}>
                  {format(new Date(user.created_at), 'MMM d, yyyy')}
                </div>

                {/* Role badge */}
                <div>
                  <span style={{ ...styles.badge, ...badgeStyle }}>
                    <span style={styles.badgeDot} />
                    {label}
                  </span>
                </div>
              </div>
            );
          })
        )}

        {/* Footer */}
        <div style={styles.footer}>
          <span style={styles.footerText}>
            🔄 Synced from Supabase
          </span>
          <span style={styles.footerText}>
            {users.length} total account{users.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </div>
  );
}