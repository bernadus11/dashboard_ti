import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const EMPTY = {
  title: '', category: 'Hardware', priority: 'Medium',
  status: 'Open', assigned_to: '', notes: ''
};

export default function TicketModal({ isOpen, onClose, onSave, ticket }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (isOpen) setForm(ticket ? { ...ticket } : EMPTY);
    setErr('');
  }, [isOpen, ticket]);

  if (!isOpen) return null;

  const handle = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.assigned_to.trim()) {
      setErr('Title and Assigned Person are required.');
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (ex) {
      setErr(ex.message);
    }
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{ticket ? 'Edit Ticket' : 'Create New Ticket'}</h2>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={submit} className="modal-body">
          {err && <div className="form-error">{err}</div>}

          <div className="form-group">
            <label>Ticket Title *</label>
            <input name="title" value={form.title} onChange={handle} placeholder="Describe the issue briefly" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handle}>
                {['Hardware','Software','Network','Other'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Priority</label>
              <select name="priority" value={form.priority} onChange={handle}>
                {['Low','Medium','High'].map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Status</label>
              <select name="status" value={form.status} onChange={handle}>
                {['Open','In Progress','Resolved','Closed'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Assigned To *</label>
              <input name="assigned_to" value={form.assigned_to} onChange={handle} placeholder="Full name" />
            </div>
          </div>

          <div className="form-group">
            <label>Notes / Comments</label>
            <textarea name="notes" value={form.notes} onChange={handle} rows={3} placeholder="Additional details..." />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : ticket ? 'Save Changes' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
