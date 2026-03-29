import useAuthStore from '../../store/authStore';
import authService from '../../services/auth.service';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const HomePage = () => {
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
    } finally {
      clearAuth();
      toast.success('Logged out');
      navigate('/auth');
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-4"
      style={{ background: 'var(--bg-base)' }}
    >
      <span style={{ fontSize: '40px' }}>🎓</span>
      <h1
        className="text-2xl font-semibold"
        style={{ color: 'var(--accent)' }}
      >
        Kampus Kart
      </h1>
      {user && (
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          Welcome, {user.name} · {user.memberId}
        </p>
      )}
      <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
        Phase 2 complete — Auth working
      </p>
      <button
        onClick={handleLogout}
        style={{
          marginTop: '12px',
          padding: '8px 20px',
          background: 'var(--accent)',
          color: '#fff',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '13px',
        }}
      >
        Logout
      </button>
    </div>
  );
};

export default HomePage;