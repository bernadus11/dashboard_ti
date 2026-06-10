import React from 'react';

const statusConfig = {
  'Open':        { cls: 'badge-open',        label: 'Open' },
  'In Progress': { cls: 'badge-inprogress',  label: 'In Progress' },
  'Resolved':    { cls: 'badge-resolved',    label: 'Resolved' },
  'Closed':      { cls: 'badge-closed',      label: 'Closed' },
};

const priorityConfig = {
  'Low':    { cls: 'priority-low',    label: 'Low' },
  'Medium': { cls: 'priority-medium', label: 'Medium' },
  'High':   { cls: 'priority-high',   label: 'High' },
};

const categoryConfig = {
  'Hardware': { cls: 'cat-hardware' },
  'Software': { cls: 'cat-software' },
  'Network':  { cls: 'cat-network' },
  'Other':    { cls: 'cat-other' },
};

export function StatusBadge({ status }) {
  const cfg = statusConfig[status] || { cls: '', label: status };
  return <span className={`badge ${cfg.cls}`}>{cfg.label}</span>;
}

export function PriorityBadge({ priority }) {
  const cfg = priorityConfig[priority] || { cls: '', label: priority };
  return <span className={`badge ${cfg.cls}`}>{cfg.label}</span>;
}

export function CategoryBadge({ category }) {
  const cfg = categoryConfig[category] || { cls: 'cat-other' };
  return <span className={`badge cat-badge ${cfg.cls}`}>{category}</span>;
}
