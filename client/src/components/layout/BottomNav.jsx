import { useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/authStore';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuthStore();

  const tabs = [
    {
      label: 'Home',
      path: '/',
      icon: (active) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill={active ? 'var(--accent)' : 'none'}
          stroke={active ? 'var(--accent)' : 'var(--text-muted)'} strokeWidth="2">
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      label: 'Search',
      path: '/search',
      icon: (active) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke={active ? 'var(--accent)' : 'var(--text-muted)'} strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      ),
    },
    {
      label: 'Add',
      path: '/items/new',
      requireAuth: true,
      icon: () => (
        <div style={{
          width: '40px', height: '40px',
          background: 'var(--accent)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginTop: '-20px',
          border: '3px solid var(--bg-base)',
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="#fff" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </div>
      ),
    },
    {
      label: 'Orders',
      path: '/orders',
      requireAuth: true,
      icon: (active) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke={active ? 'var(--accent)' : 'var(--text-muted)'} strokeWidth="2">
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      ),
    },
    {
      label: 'Profile',
      path: isAuthenticated ? '/profile' : '/auth',
      icon: (active) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
          stroke={active ? 'var(--accent)' : 'var(--text-muted)'} strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
  ];

  return (
    <nav
      className="md:hidden"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        background: 'var(--bg-surface)',
        borderTop: '0.5px solid var(--border)',
        display: 'flex',
        zIndex: 100,
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      {tabs.map((tab) => {
        const active = location.pathname === tab.path;
        return (
          <button
            key={tab.path}
            onClick={() => {
              if (tab.requireAuth && !isAuthenticated) {
                navigate('/auth');
              } else {
                navigate(tab.path);
              }
            }}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px 0',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              gap: '3px',
              minHeight: '56px',
            }}
          >
            {tab.icon(active)}
            <span
              style={{
                fontSize: '10px',
                color: active ? 'var(--accent)' : 'var(--text-muted)',
                fontWeight: active ? 500 : 400,
              }}
            >
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomNav;