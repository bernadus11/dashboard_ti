import React, { useState } from 'react';
import { Bell, Menu, LogOut } from 'lucide-react';

export default function Header({ title, onMenuToggle, onLogout, notifications = [] }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotif, setShowNotif] = useState(false);

  const handleLogout = async () => {
    if (onLogout) {
      await onLogout();
    }
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="menu-toggle" onClick={onMenuToggle}>
          <Menu size={20} />
        </button>
        <h1 className="page-title">{title}</h1>
      </div>
      <div className="topbar-right">
        <div style={{ position: 'relative' }}>
          <button className="icon-btn notif-btn" onClick={() => setShowNotif(v => !v)}>
            <Bell size={20} />
            {notifications.length > 0 && <span className="notif-dot" />}
          </button>
          {showNotif && (
            <div style={{
              position: 'absolute',
              top: 'calc(100% + 10px)',
              right: 0,
              width: '260px',
              background: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '12px',
              boxShadow: '0 10px 30px rgba(15, 23, 42, 0.12)',
              zIndex: 1000,
              padding: '12px',
            }}>
              <div style={{ marginBottom: '10px', fontWeight: 700, color: '#0f172a' }}>Notifications</div>
              {notifications.length === 0 ? (
                <div style={{ color: '#6b7280', fontSize: '0.9rem' }}>No new notifications.</div>
              ) : (
                <div style={{ display: 'grid', gap: '10px' }}>
                  {notifications.slice(0, 5).map((note) => (
                    <div key={note.id} style={{ padding: '10px 12px', borderRadius: '12px', background: '#f8fafc' }}>
                      <div style={{ fontSize: '0.88rem', color: '#0f172a' }}>{note.message}</div>
                      <div style={{ marginTop: '4px', fontSize: '0.75rem', color: '#6b7280' }}>{note.createdAt}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        <div className="user-chip" style={{ position: 'relative' }}>
          <button 
            onClick={() => setShowDropdown(!showDropdown)}
            style={{ 
              background: 'none', 
              border: 'none', 
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%'
            }}
          >
            <div className="user-avatar">AD</div>
            <span>Admin User</span>
            <span className="chevron">▾</span>
          </button>
          {showDropdown && (
            <div style={{
              position: 'absolute',
              top: '100%',
              right: 0,
              background: 'white',
              border: '1px solid #e5e7eb',
              borderRadius: '6px',
              minWidth: '150px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
              zIndex: 1000
            }}>
              <button
                onClick={handleLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  width: '100%',
                  padding: '10px 12px',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#dc2626',
                  fontSize: '14px',
                  borderRadius: '4px',
                }}
                onMouseEnter={(e) => e.target.style.background = '#fee2e2'}
                onMouseLeave={(e) => e.target.style.background = 'none'}
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
