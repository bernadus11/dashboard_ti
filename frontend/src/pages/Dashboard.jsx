import React, { useState, useMemo } from 'react';
import { FileText, FolderOpen, Clock, Flag, Eye, Pencil, Trash2, Plus, RotateCcw, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useTickets } from '../hooks/useTickets';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badges';
import TicketModal from '../components/TicketModal';
import { format } from 'date-fns';

const PAGE_SIZE = 8;

export default function Dashboard({ addNotification }) {
  const { tickets, loading, stats, addTicket, updateTicket, deleteTicket } = useTickets();

  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortField, setSortField] = useState('created_at');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTicket, setEditTicket] = useState(null);
  const [viewTicket, setViewTicket] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const filtered = useMemo(() => {
    let list = [...tickets];
    if (search) list = list.filter(t =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.ticket_number?.toLowerCase().includes(search.toLowerCase()) ||
      t.assigned_to.toLowerCase().includes(search.toLowerCase())
    );
    if (filterStatus) list = list.filter(t => t.status === filterStatus);
    if (filterPriority) list = list.filter(t => t.priority === filterPriority);
    if (filterCategory) list = list.filter(t => t.category === filterCategory);

    list.sort((a, b) => {
      const valA = a[sortField] ?? '';
      const valB = b[sortField] ?? '';
      const cmp = String(valA).localeCompare(String(valB));
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [tickets, search, filterStatus, filterPriority, filterCategory, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const SortIcon = ({ field }) => {
    if (sortField !== field) return <span className="sort-icon">↕</span>;
    return <span className="sort-icon active">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  };

  const clearFilters = () => {
    setSearch(''); setFilterStatus(''); setFilterPriority(''); setFilterCategory('');
    setPage(1);
  };

  const openCreate = () => { setEditTicket(null); setModalOpen(true); };
  const openEdit = (t) => { setEditTicket(t); setModalOpen(true); };

  const handleSave = async (form) => {
    if (editTicket) {
      const { id, ticket_number, created_at, ...rest } = form;
      await updateTicket(editTicket.id, rest);
      addNotification?.('Ticket updated successfully.');
    } else {
      const { id, ticket_number, created_at, ...rest } = form;
      await addTicket(rest);
      addNotification?.('New ticket created successfully.');
    }
    setPage(1);
  };

  const confirmDelete = async () => {
    await deleteTicket(deleteConfirm);
    setDeleteConfirm(null);
  };

  const statCards = [
    { icon: FileText,   color: 'blue',   label: 'Total Tickets',          value: stats.total,       sub: 'All tickets created' },
    { icon: FolderOpen, color: 'green',  label: 'Open Tickets',           value: stats.open,        sub: 'Tickets that are open' },
    { icon: Clock,      color: 'yellow', label: 'In Progress Tickets',    value: stats.inProgress,  sub: 'Tickets in progress' },
    { icon: Flag,       color: 'red',    label: 'High Priority Tickets',  value: stats.highPriority,sub: 'High priority issues' },
  ];

  return (
    <div className="page">
      <div className="page-header-row">
        <div>
          <h2 className="welcome-title">Welcome back, Admin! 👋</h2>
          <p className="welcome-sub">Here's what's happening with your IT tickets today.</p>
        </div>
        <button className="btn-primary" onClick={openCreate}>
          <Plus size={16} /> Create New Ticket
        </button>
      </div>

      {/* Stat cards */}
      <div className="stat-grid">
        {statCards.map(({ icon: Icon, color, label, value, sub }) => (
          <div className={`stat-card stat-${color}`} key={label}>
            <div className={`stat-icon-wrap stat-icon-${color}`}>
              <Icon size={24} />
            </div>
            <div className="stat-body">
              <p className="stat-label">{label}</p>
              <p className="stat-value">{value}</p>
              <p className="stat-sub">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <div className="search-wrap">
          <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input
            className="search-input"
            placeholder="Search tickets..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className="filter-select" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1); }}>
          <option value="">All Status</option>
          {['Open','In Progress','Resolved','Closed'].map(s => <option key={s}>{s}</option>)}
        </select>
        <select className="filter-select" value={filterPriority} onChange={e => { setFilterPriority(e.target.value); setPage(1); }}>
          <option value="">All Priority</option>
          {['Low','Medium','High'].map(p => <option key={p}>{p}</option>)}
        </select>
        <select className="filter-select" value={filterCategory} onChange={e => { setFilterCategory(e.target.value); setPage(1); }}>
          <option value="">All Category</option>
          {['Hardware','Software','Network','Other'].map(c => <option key={c}>{c}</option>)}
        </select>
        <button className="btn-clear" onClick={clearFilters}><RotateCcw size={14} /> Clear Filters</button>
      </div>

      {/* Table */}
      <div className="table-wrap">
        {loading ? (
          <div className="table-loading">Loading tickets…</div>
        ) : (
          <table className="ticket-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Ticket Title</th>
                <th>Category</th>
                <th onClick={() => toggleSort('priority')} className="sortable">Priority <SortIcon field="priority" /></th>
                <th onClick={() => toggleSort('status')} className="sortable">Status <SortIcon field="status" /></th>
                <th>Assigned Person</th>
                <th onClick={() => toggleSort('created_at')} className="sortable">Created Date <SortIcon field="created_at" /></th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={8} className="empty-row">No tickets found. Try adjusting your filters.</td></tr>
              ) : paginated.map(ticket => (
                <tr key={ticket.id}>
                  <td className="ticket-id" data-label="ID">#{ticket.ticket_number}</td>
                  <td className="ticket-title" data-label="Title">{ticket.title}</td>
                  <td data-label="Category"><CategoryBadge category={ticket.category} /></td>
                  <td data-label="Priority"><PriorityBadge priority={ticket.priority} /></td>
                  <td data-label="Status"><StatusBadge status={ticket.status} /></td>
                  <td data-label="Assigned To">{ticket.assigned_to}</td>
                  <td className="date-cell" data-label="Created">{format(new Date(ticket.created_at), 'MMM dd, yyyy hh:mm a')}</td>
                  <td data-label="Actions">
                    <div className="action-btns">
                      <button className="act-btn view-btn" title="View" onClick={() => setViewTicket(ticket)}><Eye size={15} /></button>
                      <button className="act-btn edit-btn" title="Edit" onClick={() => openEdit(ticket)}><Pencil size={15} /></button>
                      <button className="act-btn del-btn" title="Delete" onClick={() => setDeleteConfirm(ticket.id)}><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        <div className="pagination">
          <span className="pag-info">Showing {filtered.length === 0 ? 0 : (page-1)*PAGE_SIZE+1} to {Math.min(page*PAGE_SIZE, filtered.length)} of {filtered.length} tickets</span>
          <div className="pag-controls">
            <button className="pag-btn" onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}><ChevronLeft size={15} /></button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i+1} className={`pag-btn ${page===i+1?'pag-active':''}`} onClick={() => setPage(i+1)}>{i+1}</button>
            ))}
            <button className="pag-btn" onClick={() => setPage(p => Math.min(totalPages,p+1))} disabled={page===totalPages}><ChevronRight size={15} /></button>
          </div>
        </div>
      </div>

      {/* Create/Edit Modal */}
      <TicketModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        ticket={editTicket}
      />

      {/* View Modal */}
      {viewTicket && (
        <div className="modal-overlay" onClick={() => setViewTicket(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>#{viewTicket.ticket_number} — {viewTicket.title}</h2>
              <button className="modal-close" onClick={() => setViewTicket(null)}><X size={18} /></button>
            </div>
            <div className="modal-body view-body">
              <div className="view-row"><span>Category</span><CategoryBadge category={viewTicket.category} /></div>
              <div className="view-row"><span>Priority</span><PriorityBadge priority={viewTicket.priority} /></div>
              <div className="view-row"><span>Status</span><StatusBadge status={viewTicket.status} /></div>
              <div className="view-row"><span>Assigned To</span><strong>{viewTicket.assigned_to}</strong></div>
              <div className="view-row"><span>Created</span>{format(new Date(viewTicket.created_at), 'PPPp')}</div>
              {viewTicket.notes && (
                <div className="view-notes">
                  <p className="notes-label">Notes</p>
                  <p>{viewTicket.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal confirm-modal">
            <div className="modal-header">
              <h2>Delete Ticket</h2>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this ticket? This action cannot be undone.</p>
              <div className="modal-footer">
                <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Cancel</button>
                <button className="btn-danger" onClick={confirmDelete}>Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
