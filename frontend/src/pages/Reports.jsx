import React, { useMemo } from 'react';
import { useTickets } from '../hooks/useTickets';

/* ─── Constants ────────────────────────────────────────────────── */
const CATEGORY_ORDER = ['Hardware', 'Software', 'Network', 'Other'];
const PRIORITY_ORDER = ['High', 'Medium', 'Low'];

const CATEGORY_COLORS = {
  Hardware: { bar: '#3b82f6', light: '#dbeafe', text: '#1d4ed8' },
  Software: { bar: '#8b5cf6', light: '#ede9fe', text: '#6d28d9' },
  Network:  { bar: '#06b6d4', light: '#cffafe', text: '#0e7490' },
  Other:    { bar: '#64748b', light: '#f1f5f9', text: '#475569' },
};

const PRIORITY_COLORS = {
  High:   { bar: '#ef4444', light: '#fee2e2', text: '#b91c1c' },
  Medium: { bar: '#f59e0b', light: '#fef3c7', text: '#b45309' },
  Low:    { bar: '#22c55e', light: '#dcfce7', text: '#15803d' },
};

/* ─── Donut Chart ───────────────────────────────────────────────── */
function DonutChart({ data, size = 120, strokeWidth = 18 }) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const total = data.reduce((s, d) => s + d.value, 0);
  let offset = 0;

  if (total === 0) {
    return (
      <div style={{ width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e2e8f0" strokeWidth={strokeWidth} />
          <text x="50%" y="50%" textAnchor="middle" dy="0.35em" fontSize="12" fill="#94a3b8">0</text>
        </svg>
      </div>
    );
  }

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      {data.map((d, i) => {
        const pct = d.value / total;
        const dash = pct * circumference;
        const gap = circumference - dash;
        const segment = (
          <circle
            key={i}
            cx={size / 2} cy={size / 2} r={r}
            fill="none"
            stroke={d.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={-offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dasharray 0.4s ease' }}
          />
        );
        offset += dash;
        return segment;
      })}
      <text x="50%" y="50%" textAnchor="middle" dy="0.35em"
        fontSize="16" fontWeight="700" fill="#0f172a"
        style={{ transform: 'rotate(90deg)', transformOrigin: '50% 50%' }}>
        {total}
      </text>
    </svg>
  );
}

function CompactBar({ label, value, percent, color }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontSize: '0.78rem', color: '#475569' }}>
        <span>{label}</span>
        <span style={{ fontWeight: 700, color: '#0f172a' }}>{value}</span>
      </div>
      <div style={{ gridColumn: '1 / -1', height: '8px', borderRadius: '999px', background: '#eef2ff', overflow: 'hidden' }}>
        <div style={{ width: `${percent}%`, height: '100%', borderRadius: '999px', background: color, transition: 'width 0.3s ease' }} />
      </div>
    </div>
  );
}

/* ─── Bar Chart (grouped / simple) ─────────────────────────────── */
function BarChart({ data, maxValue, height = 130 }) {
  const barWidth = 24;
  const gap = 16;
  const leftPad = 26;
  const topPad = 10;
  const bottomPad = 24;
  const innerH = height - topPad - bottomPad;
  const totalW = leftPad + data.length * (barWidth + gap) + gap;
  const gridLines = 3;

  return (
    <svg width="100%" viewBox={`0 0 ${totalW} ${height}`} style={{ overflow: 'visible' }}>
      {/* Grid lines */}
      {Array.from({ length: gridLines + 1 }).map((_, i) => {
        const y = topPad + (i / gridLines) * innerH;
        const val = Math.round(maxValue * (1 - i / gridLines));
        return (
          <g key={i}>
            <line x1={leftPad} x2={totalW - gap} y1={y} y2={y} stroke="#e5e7eb" strokeWidth="0.8" />
            <text x={leftPad - 6} y={y + 3} textAnchor="end" fontSize="8" fill="#94a3b8">{val}</text>
          </g>
        );
      })}

      {/* Bars */}
      {data.map((d, i) => {
        const barH = maxValue > 0 ? (d.value / maxValue) * innerH : 0;
        const x = leftPad + gap + i * (barWidth + gap);
        const y = topPad + innerH - barH;
        return (
          <g key={d.label}>
            <rect x={x} y={topPad} width={barWidth} height={innerH} rx="6" fill="#f8fafc" />
            {d.value > 0 && (
              <rect x={x} y={y} width={barWidth} height={barH} rx="6" fill={d.color} opacity="0.9" />
            )}
            {d.value > 0 && (
              <text x={x + barWidth / 2} y={y - 6} textAnchor="middle" fontSize="9" fontWeight="700" fill={d.color}>{d.value}</text>
            )}
            <text x={x + barWidth / 2} y={height - 6} textAnchor="middle" fontSize="9" fill="#64748b">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

/* ─── Stat Card ─────────────────────────────────────────────────── */
function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div style={{
      background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px',
      padding: '1.1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '8px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontSize: '0.7rem', fontWeight: 600, color: '#64748b',
          textTransform: 'uppercase', letterSpacing: '0.06em',
        }}>{label}</span>
        <div style={{
          width: 32, height: 32, borderRadius: '8px',
          background: accent + '22', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontSize: '1rem',
        }}>{icon}</div>
      </div>
      <div style={{ fontSize: '2rem', fontWeight: 700, color: '#0f172a', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{sub}</div>}
    </div>
  );
}

/* ─── Main Component ────────────────────────────────────────────── */
export default function Reports() {
  const { tickets, loading, error } = useTickets();

  const categoryCounts = useMemo(() => {
    const counts = CATEGORY_ORDER.reduce((acc, c) => ({ ...acc, [c]: 0 }), {});
    tickets.forEach(t => { if (counts.hasOwnProperty(t.category)) counts[t.category]++; });
    return counts;
  }, [tickets]);

  const priorityCounts = useMemo(() => {
    const counts = PRIORITY_ORDER.reduce((acc, p) => ({ ...acc, [p]: 0 }), {});
    tickets.forEach(t => { if (counts.hasOwnProperty(t.priority)) counts[t.priority]++; });
    return counts;
  }, [tickets]);

  const statusCounts = useMemo(() => {
    const counts = {};
    tickets.forEach(t => { counts[t.status] = (counts[t.status] || 0) + 1; });
    return counts;
  }, [tickets]);

  const totalTickets = tickets.length;
  const openTickets = (statusCounts['Open'] || 0) + (statusCounts['In Progress'] || 0);
  const resolvedTickets = (statusCounts['Resolved'] || 0) + (statusCounts['Closed'] || 0);
  const highPriority = priorityCounts['High'] || 0;

  const maxCat = Math.max(...Object.values(categoryCounts), 1);
  const maxPri = Math.max(...Object.values(priorityCounts), 1);

  /* Donut data */
  const donutCategory = CATEGORY_ORDER
    .filter(c => categoryCounts[c] > 0)
    .map(c => ({ label: c, value: categoryCounts[c], color: CATEGORY_COLORS[c].bar }));

  const donutPriority = PRIORITY_ORDER
    .filter(p => priorityCounts[p] > 0)
    .map(p => ({ label: p, value: priorityCounts[p], color: PRIORITY_COLORS[p].bar }));

  return (
    <div style={{ padding: 0, background: '#f8fafc', minHeight: '100%' }}>

      {/* Page header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>
          Reports &amp; trends
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#64748b', margin: 0 }}>
          Insightful visualizations for categories, priorities, and ticket activity.
        </p>
      </div>

      {/* ── Stat cards row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '14px', marginBottom: '1.5rem' }}
           className="reports-stat-grid">
        <StatCard icon="🎫" label="Total tickets"   value={totalTickets} sub="All time"                  accent="#3b82f6" />
        <StatCard icon="🔓" label="Open / in progress" value={openTickets}  sub="Needs action"           accent="#f59e0b" />
        <StatCard icon="✅" label="Resolved"         value={resolvedTickets} sub="Completed tickets"     accent="#22c55e" />
        <StatCard icon="🔴" label="High priority"    value={highPriority}  sub="Urgent items"            accent="#ef4444" />
      </div>

      {loading ? (
        <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8' }}>Loading report data…</div>
      ) : error ? (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', padding: '12px 16px', color: '#dc2626', fontSize: '0.875rem', marginBottom: '1rem' }}>
          ⚠️ {error}
        </div>
      ) : (
        <>
          {/* ── Row: Category summary + Category donut ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '14px', marginBottom: '14px' }}
               className="reports-chart-row">

            {/* Category volume compact list */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.1rem' }}>
              <div style={{ marginBottom: '0.85rem' }}>
                <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>Category volume</h3>
                <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>Minimal category overview</p>
              </div>
              {CATEGORY_ORDER.map(c => {
                const value = categoryCounts[c];
                const pct = totalTickets > 0 ? Math.round((value / totalTickets) * 100) : 0;
                return (
                  <CompactBar
                    key={c}
                    label={c}
                    value={value}
                    percent={pct}
                    color={CATEGORY_COLORS[c].bar}
                  />
                );
              })}
            </div>

            {/* Category donut */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.1rem', display: 'flex', flexDirection: 'column' }}>
              <div style={{ marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>Category split</h3>
                <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>Share by category</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flex: 1 }}>
                <DonutChart data={donutCategory.length ? donutCategory : [{ value: 1, color: '#e2e8f0' }]} size={100} strokeWidth={16} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                  {CATEGORY_ORDER.map(c => {
                    const val = categoryCounts[c];
                    const pct = totalTickets > 0 ? Math.round((val / totalTickets) * 100) : 0;
                    return (
                      <div key={c} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: CATEGORY_COLORS[c].bar, flexShrink: 0 }} />
                        <span style={{ fontSize: '0.78rem', color: '#475569', flex: 1 }}>{c}</span>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0f172a' }}>{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ── Row: Priority bar chart + Priority donut ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '14px', marginBottom: '14px' }}
               className="reports-chart-row">

            {/* Priority volume compact list */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.1rem' }}>
              <div style={{ marginBottom: '0.85rem' }}>
                <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>Priority breakdown</h3>
                <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>Minimal urgency overview</p>
              </div>
              {PRIORITY_ORDER.map(p => {
                const value = priorityCounts[p] || 0;
                const pct = totalTickets > 0 ? Math.round((value / totalTickets) * 100) : 0;
                return (
                  <CompactBar
                    key={p}
                    label={p}
                    value={value}
                    percent={pct}
                    color={PRIORITY_COLORS[p].bar}
                  />
                );
              })}
            </div>

            {/* Priority donut */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.1rem', display: 'flex', flexDirection: 'column' }}>
              <div style={{ marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a', margin: '0 0 4px' }}>Priority split</h3>
                <p style={{ fontSize: '0.78rem', color: '#64748b', margin: 0 }}>Urgency distribution</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flex: 1 }}>
                <DonutChart data={donutPriority.length ? donutPriority : [{ value: 1, color: '#e2e8f0' }]} size={100} strokeWidth={16} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                  {PRIORITY_ORDER.map(p => {
                    const val = priorityCounts[p];
                    const pct = totalTickets > 0 ? Math.round((val / totalTickets) * 100) : 0;
                    return (
                      <div key={p} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: PRIORITY_COLORS[p].bar, flexShrink: 0 }} />
                        <span style={{ fontSize: '0.78rem', color: '#475569', flex: 1 }}>{p}</span>
                        <span style={{
                          fontSize: '0.72rem', fontWeight: 700, padding: '1px 7px', borderRadius: '20px',
                          background: PRIORITY_COLORS[p].light, color: PRIORITY_COLORS[p].text,
                        }}>{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ── Summary table ── */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden' }} className="reports-summary-table">
            <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid #f1f5f9' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', margin: '0 0 2px' }}>Category summary</h3>
              <p style={{ fontSize: '0.78rem', color: '#94a3b8', margin: 0 }}>Full breakdown with progress indicators</p>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Category', 'Tickets', 'Share', 'Progress'].map(h => (
                    <th key={h} style={{ padding: '9px 16px', textAlign: 'left', fontSize: '0.7rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid #f1f5f9' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CATEGORY_ORDER.map((cat, i) => {
                  const val = categoryCounts[cat];
                  const pct = totalTickets > 0 ? Math.round((val / totalTickets) * 100) : 0;
                  const barPct = maxCat > 0 ? Math.round((val / maxCat) * 100) : 0;
                  const isLast = i === CATEGORY_ORDER.length - 1;
                  return (
                    <tr key={cat} style={{ borderBottom: isLast ? 'none' : '1px solid #f8fafc' }}>
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ width: 9, height: 9, borderRadius: '50%', background: CATEGORY_COLORS[cat].bar, flexShrink: 0 }} />
                          <span style={{ fontSize: '0.875rem', color: '#0f172a', fontWeight: 500 }}>{cat}</span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '0.875rem', fontWeight: 700, color: '#0f172a' }}>{val}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '20px',
                          background: CATEGORY_COLORS[cat].light, color: CATEGORY_COLORS[cat].text,
                        }}>{pct}%</span>
                      </td>
                      <td style={{ padding: '12px 16px', width: '200px' }}>
                        <div style={{ background: '#f1f5f9', borderRadius: '99px', height: '6px', overflow: 'hidden' }}>
                          <div style={{ width: `${barPct}%`, height: '100%', borderRadius: '99px', background: CATEGORY_COLORS[cat].bar, transition: 'width 0.5s ease' }} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}