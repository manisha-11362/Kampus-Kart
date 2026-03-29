import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useTheme from './hooks/useTheme';

const App = () => {
  const { theme, toggle } = useTheme();

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-surface)',
            color: 'var(--text-primary)',
            border: '0.5px solid var(--border)',
            fontSize: '13px',
          },
        }}
      />
      <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
        <button
          onClick={toggle}
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            zIndex: 999,
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            background: 'var(--accent)',
            border: 'none',
            cursor: 'pointer',
            fontSize: '18px',
          }}
        >
          {theme === 'light' ? '🌙' : '☀️'}
        </button>

        <Routes>
          <Route
            path="/"
            element={
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100vh',
                flexDirection: 'column',
                gap: '8px',
              }}>
                <span style={{ fontSize: '32px' }}>🎓</span>
                <h1 style={{ color: 'var(--accent)', fontSize: '24px', fontWeight: 600 }}>
                  Kampus Kart
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                  Phase 1 complete — server is running
                </p>
              </div>
            }
          />
        </Routes>
      </div>
    </BrowserRouter>
  );
};

export default App;