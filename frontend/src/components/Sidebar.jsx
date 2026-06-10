import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Ticket, Users, BarChart2, LogOut, Monitor, HelpCircle
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tickets', icon: Ticket, label: 'Tickets' },
  { to: '/users', icon: Users, label: 'Users' },
  { to: '/reports', icon: BarChart2, label: 'Reports' },
  { to: '/help', icon: HelpCircle, label: 'Help / FAQ' },
];

export default function Sidebar({ onLogout, onClose }) {
  const handleLogout = async () => {
    if (onLogout) {
      await onLogout();
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Monitor size={22} className="brand-icon" />
        <span>IT TICKET DASHBOARD</span>
      </div>
      <nav className="sidebar-nav">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={() => {
              // Tutup sidebar di mobile saat item diklik
              if (window.innerWidth < 768 && onClose) onClose();
            }}
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <button className="nav-item logout-btn" onClick={handleLogout} title="Sign out">
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
