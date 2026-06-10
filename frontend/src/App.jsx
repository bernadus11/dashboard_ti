import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { supabase } from './lib/supabase';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Tickets from './pages/Tickets';
import Users from './pages/Users';
import Reports from './pages/Reports';
import Help from './pages/Help';
import AuthPage from './pages/AuthPage';
import { Loader } from 'lucide-react';

const Placeholder = ({ title }) => (
  <div className="page placeholder-page">
    <h2>{title}</h2>
    <p>This section is under construction.</p>
  </div>
);

function Layout({ onLogout, notifications, addNotification }) {
  const isMobile = () => window.innerWidth < 768;
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile());
  const location = useLocation();

  // Tutup sidebar saat navigasi di mobile
  React.useEffect(() => {
    if (isMobile()) setSidebarOpen(false);
  }, [location.pathname]);

  // Saat resize, sesuaikan state sidebar
  React.useEffect(() => {
    const handleResize = () => {
      if (!isMobile()) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const pageTitles = {
    '/': 'Dashboard',
    '/tickets': 'Tickets',
    '/users': 'Users',
    '/reports': 'Reports',
    '/help': 'Help / FAQ',
  };

  return (
    <div className={`app-shell ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
      {/* Overlay backdrop untuk mobile */}
      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}
      <Sidebar onLogout={onLogout} onClose={() => setSidebarOpen(false)} />
      <div className="main-area">
        <Header
          title={pageTitles[location.pathname] || 'Dashboard'}
          onMenuToggle={() => setSidebarOpen(v => !v)}
          onLogout={onLogout}
          notifications={notifications}
        />
        <main className="content-area">
          <Routes>
            <Route path="/" element={<Dashboard addNotification={addNotification} />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/users" element={<Users />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/help" element={<Help />} />
            <Route path="*" element={<Dashboard addNotification={addNotification} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notifications, setNotifications] = useState([]);

  const addNotification = (message) => {
    setNotifications((current) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        message,
        createdAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        read: false,
      },
      ...current,
    ]);
  };

  useEffect(() => {
    if (!supabase) {
      setError('Supabase not configured. Check your environment variables.');
      setLoading(false);
      return;
    }

    // Check if user is already logged in
    const checkAuth = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        const session = data?.session;
        if (session?.user) {
          // Force login page on reload instead of restoring an old session.
          await supabase.auth.signOut();
          setUser(null);
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Auth check error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user || null);
    });

    return () => subscription?.unsubscribe();
  }, []);

  const ensureProfile = async (user) => {
    if (!user?.id || !supabase) return;
    const { error: profileError } = await supabase.from('profiles').upsert([
      {
        id: user.id,
        email: user.email,
        role: 'Admin',
      }
    ], { onConflict: 'id' });
    if (profileError) {
      console.warn('Unable to upsert profile record:', profileError.message);
    }
  };

  const handleLogin = async (email, password) => {
    if (!supabase) throw new Error('Supabase not configured');
    setError(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    const user = data?.session?.user || null;
    setUser(user);
    await ensureProfile(user);
  };

  const handleRegister = async (email, password) => {
    if (!supabase) throw new Error('Supabase not configured');
    setError(null);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw new Error(error.message);
    const user = data?.user || data?.session?.user || null;
    await ensureProfile(user);
    return data;
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <Loader size={48} className="spin" />
        <p>Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Configuration Error</h2>
        <p>{error}</p>
        <p>Please check your Supabase environment variables.</p>
      </div>
    );
  }

  // If user is not authenticated, show auth page
  if (!user) {
    return <AuthPage onLogin={handleLogin} onRegister={handleRegister} />;
  }

  // If user is authenticated, show dashboard
  return (
    <BrowserRouter>
      <Layout onLogout={handleLogout} notifications={notifications} addNotification={addNotification} />
    </BrowserRouter>
  );
}

export default App;
