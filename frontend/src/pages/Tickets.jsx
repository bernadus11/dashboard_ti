import React, { useMemo, useState } from 'react';
import { Search, RotateCcw, Eye, X } from 'lucide-react';
import { format } from 'date-fns';
import { useTickets } from '../hooks/useTickets';
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/Badges';

/* ── Color maps for left border accent per status/priority ──── */
const STATUS_ACCENT = {
  'Open':        '#3b82f6',
  'In Progress': '#f59e0b',
  'Resolved':    '#22c55e',
  'Closed':      '#94a3b8',
};
const PRIORITY_DOT = {
  High:   '#f43f5e',
  Medium: '#f59e0b',
  Low:    '#22c55e',
};

/* ── Inline style constants ──────────────────────────────────── */
const S = {
  page: { padding: 0, background: '#f8fafc', minHeight: '100%' },

  pageTitle:  { fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', margin: '0 0 3px' },
  pageSub:    { fontSize: '0.8rem', color: '#64748b', margin: '0 0 1.25rem' },

  /* Stat strip */
  statStrip:  { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '14px' },
  statCard:   {
    background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px',
    padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: '4px',
  },
  statLabel:  { fontSize: '0.65rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' },
  statVal:    { fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', lineHeight: 1 },

  /* Filter bar */
  filterBar:  {
    background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px',
    padding: '10px 14px', display: 'flex', alignItems: 'center', gap: '10px',
    marginBottom: '16px', flexWrap: 'wrap',
  },
  searchWrap: {
    display: 'flex', alignItems: 'center', gap: '7px',
    background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px',
    padding: '6px 10px', flex: 1, minWidth: '180px',
  },
  searchInput: { border: 'none', background: 'transparent', outline: 'none', fontSize: '0.82rem', color: '#0f172a', width: '100%' },
  select: {
    border: '1px solid #e2e8f0', borderRadius: '8px', padding: '6px 10px',
    fontSize: '0.8rem', color: '#0f172a', background: '#fff', outline: 'none', cursor: 'pointer',
  },
  clearBtn: {
    display: 'flex', alignItems: 'center', gap: '5px',
    border: '1px solid #e2e8f0', borderRadius: '8px', padding: '6px 12px',
    fontSize: '0.78rem', color: '#64748b', background: '#fff', cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  countBadge: {
    marginLeft: 'auto', fontSize: '0.72rem', color: '#64748b',
    background: '#f1f5f9', border: '1px solid #e2e8f0',
    borderRadius: '20px', padding: '3px 10px', whiteSpace: 'nowrap', fontWeight: 500,
  },

  /* Card grid */
  grid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px' },

  /* Ticket card */
  card: (accent) => ({
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderLeft: `3px solid ${accent}`,
    borderRadius: '12px',
    padding: '16px 18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    transition: 'box-shadow 0.15s',
  }),

  cardHead:     { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' },
  cardTitle:    { fontSize: '0.9rem', fontWeight: 700, color: '#0f172a', margin: 0, lineHeight: 1.35 },
  cardMeta:     { fontSize: '0.72rem', color: '#94a3b8', margin: '3px 0 0', fontFamily: 'ui-monospace, monospace' },

  cardBadgeRow: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' },

  cardFooter:   {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: '10px', borderTop: '1px solid #f1f5f9', marginTop: '2px',
  },
  assignedTxt:  { fontSize: '0.75rem', color: '#64748b' },
  assignedName: { fontWeight: 600, color: '#0f172a' },

  viewBtn: {
    display: 'flex', alignItems: 'center', gap: '5px',
    border: '1px solid #e2e8f0', borderRadius: '8px', padding: '5px 12px',
    fontSize: '0.75rem', color: '#3b82f6', background: '#eff6ff', cursor: 'pointer',
    fontWeight: 600,
  },

  /* Priority dot */
  priDot: (p) => ({
    width: 7, height: 7, borderRadius: '50%',
    background: PRIORITY_DOT[p] || '#94a3b8', flexShrink: 0,
    display: 'inline-block', marginRight: 3,
  }),

  /* Empty / loading */
  stateBox: { padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem', gridColumn: '1/-1' },

  /* Modal overlay */
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 999, padding: '1rem',
  },
  modal: {
    background: '#fff', borderRadius: '16px', width: '100%', maxWidth: '520px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
    display: 'flex', flexDirection: 'column', overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
    padding: '18px 20px', borderBottom: '1px solid #f1f5f9', gap: '12px',
  },
  modalTicketNum: { fontSize: '0.7rem', fontWeight: 600, color: '#3b82f6', fontFamily: 'ui-monospace, monospace', marginBottom: '3px' },
  modalTitle:     { fontSize: '1rem', fontWeight: 700, color: '#0f172a', margin: 0, lineHeight: 1.3 },
  modalClose: {
    border: '1px solid #e2e8f0', borderRadius: '8px', padding: '4px 8px',
    background: '#f8fafc', cursor: 'pointer', color: '#64748b', flexShrink: 0,
    display: 'flex', alignItems: 'center',
  },
  modalBody:      { padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '0' },
  modalRow: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '10px 0', borderBottom: '1px solid #f8fafc',
  },
  modalRowLabel:  { fontSize: '0.78rem', color: '#94a3b8', fontWeight: 500 },
  modalRowVal:    { fontSize: '0.82rem', color: '#0f172a', fontWeight: 600 },
  notesBox: {
    marginTop: '12px', background: '#f8fafc', borderRadius: '8px',
    border: '1px solid #e2e8f0', padding: '12px 14px',
  },
  notesLabel: { fontSize: '0.68rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' },
  notesText:  { fontSize: '0.82rem', color: '#475569', lineHeight: 1.6, margin: 0 },
};

/* ── Stat card ───────────────────────────────────────────────── */
function StatCard({ label, value, emoji, accentColor }) {
  return (
    <div style={{ ...S.statCard, borderTop: `3px solid ${accentColor}` }}>
      <span style={S.statLabel}>{emoji} {label}</span>
      <span style={S.statVal}>{value}</span>
    </div>
  );
}

/* ── Main ────────────────────────────────────────────────────── */
export default function Tickets() {
  const { tickets, loading, error } = useTickets();
  const [search, setSearch]             = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [viewTicket, setViewTicket]     = useState(null);
  const [hoveredId, setHoveredId]       = useState(null);

  const filtered = useMemo(() => {
    let list = [...tickets];
    if (search) list = list.filter(t =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.ticket_number?.toLowerCase().includes(search.toLowerCase()) ||
      t.assigned_to?.toLowerCase().includes(search.toLowerCase())
    );
    if (filterStatus)   list = list.filter(t => t.status === filterStatus);
    if (filterPriority) list = list.filter(t => t.priority === filterPriority);
    // Sort by ID ascending (oldest first, #1 at top)
    list.sort((a, b) => a.id - b.id);
    return list;
  }, [tickets, search, filterStatus, filterPriority]);

  const summary = useMemo(() => ({
    total:  tickets.length,
    open:   tickets.filter(t => t.status === 'Open').length,
    inProg: tickets.filter(t => t.status === 'In Progress').length,
    high:   tickets.filter(t => t.priority === 'High').length,
  }), [tickets]);

  const clearFilters = () => { setSearch(''); setFilterStatus(''); setFilterPriority(''); };
  const hasFilter    = search || filterStatus || filterPriority;

  return (
    <div style={S.page}>
      {/* Header */}
      <h2 style={S.pageTitle}>Tickets overview</h2>
      <p style={S.pageSub}>A fresh ticket board with quick access to status and priority.</p>

      {/* Stat strip */}
      <div style={S.statStrip} className="tickets-stat-strip">
        <StatCard label="Total tickets"   value={summary.total}  emoji="🎫" accentColor="#3b82f6" />
        <StatCard label="Open"            value={summary.open}   emoji="🔓" accentColor="#f59e0b" />
        <StatCard label="In progress"     value={summary.inProg} emoji="⚙️" accentColor="#8b5cf6" />
        <StatCard label="High priority"   value={summary.high}   emoji="🔴" accentColor="#f43f5e" />
      </div>

      {/* Filter bar */}
      <div style={S.filterBar} className="tickets-filter-bar">
        <div style={S.searchWrap}>
          <Search size={14} color="#94a3b8" />
          <input
            style={S.searchInput}
            placeholder="Search by title, ticket no, assignee…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select style={S.select} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          {['Open','In Progress','Resolved','Closed'].map(s => <option key={s}>{s}</option>)}
        </select>
        <select style={S.select} value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
          <option value="">All Priority</option>
          {['High','Medium','Low'].map(p => <option key={p}>{p}</option>)}
        </select>
        {hasFilter && (
          <button style={S.clearBtn} onClick={clearFilters}>
            <RotateCcw size={12} /> Clear
          </button>
        )}
        <span style={S.countBadge}>{filtered.length} ticket{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Grid */}
      <div style={S.grid} className="tickets-cards-grid">
        {loading ? (
          <div style={S.stateBox}>Loading tickets…</div>
        ) : error ? (
          <div style={{ ...S.stateBox, color: '#dc2626' }}>⚠️ {error}</div>
        ) : filtered.length === 0 ? (
          <div style={S.stateBox}>
            {hasFilter ? 'No tickets match your filters.' : 'No tickets found yet.'}
          </div>
        ) : (
          filtered.map(ticket => {
            const accent  = STATUS_ACCENT[ticket.status] || '#94a3b8';
            const isHover = hoveredId === ticket.id;
            return (
              <article
                key={ticket.id}
                style={{
                  ...S.card(accent),
                  boxShadow: isHover ? '0 4px 16px rgba(0,0,0,0.08)' : 'none',
                }}
                onMouseEnter={() => setHoveredId(ticket.id)}
                onMouseLeave={() => setHoveredId(null)}
              >
                {/* Head */}
                <div style={S.cardHead}>
                  <div style={{ flex: 1 }}>
                    <h3 style={S.cardTitle}>{ticket.title}</h3>
                    <p style={S.cardMeta}>#{ticket.ticket_number} · {format(new Date(ticket.created_at), 'MMM d, yyyy')}</p>
                  </div>
                  <StatusBadge status={ticket.status} />
                </div>

                {/* Badges */}
                <div style={S.cardBadgeRow}>
                  <CategoryBadge category={ticket.category} />
                  <PriorityBadge priority={ticket.priority} />
                </div>

                {/* Footer */}
                <div style={S.cardFooter}>
                  <span style={S.assignedTxt}>
                    Assigned to <span style={S.assignedName}>{ticket.assigned_to}</span>
                  </span>
                  <button style={S.viewBtn} onClick={() => setViewTicket(ticket)}>
                    <Eye size={13} /> View details
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Modal */}
      {viewTicket && (
        <div style={S.overlay} onClick={() => setViewTicket(null)}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>
            {/* Modal header */}
            <div style={S.modalHeader}>
              <div>
                <p style={S.modalTicketNum}>#{viewTicket.ticket_number}</p>
                <h2 style={S.modalTitle}>{viewTicket.title}</h2>
              </div>
              <button style={S.modalClose} onClick={() => setViewTicket(null)}>
                <X size={15} />
              </button>
            </div>

            {/* Modal body */}
            <div style={S.modalBody}>
              {[
                { label: 'Category',    node: <CategoryBadge category={viewTicket.category} /> },
                { label: 'Priority',    node: <PriorityBadge priority={viewTicket.priority} /> },
                { label: 'Status',      node: <StatusBadge status={viewTicket.status} /> },
                { label: 'Assigned to', node: <span style={S.modalRowVal}>{viewTicket.assigned_to}</span> },
                { label: 'Created',     node: <span style={S.modalRowVal}>{format(new Date(viewTicket.created_at), 'MMM d, yyyy · HH:mm')}</span> },
              ].map(({ label, node }) => (
                <div key={label} style={S.modalRow}>
                  <span style={S.modalRowLabel}>{label}</span>
                  {node}
                </div>
              ))}

              {viewTicket.notes && (
                <div style={S.notesBox}>
                  <p style={S.notesLabel}>Notes</p>
                  <p style={S.notesText}>{viewTicket.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}