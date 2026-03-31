import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import useTheme from '../../hooks/useTheme';
import authService from '../../services/auth.service';
import itemService from '../../services/item.service';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const { theme, toggle } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const searchRef = useRef(null);
  const profileRef = useRef(null);
  const searchTimer = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchInput = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    clearTimeout(searchTimer.current);
    if (val.length >= 2) {
      searchTimer.current = setTimeout(async () => {
        try {
          const res = await itemService.searchAutocomplete(val);
          setSuggestions(res.data.data || []);
          setShowSuggestions(true);
        } catch {
          setSuggestions([]);
        }
      }, 300);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?q=${encodeURIComponent(searchQuery.trim())}`);
      setShowSuggestions(false);
    }
  };

  const handleSuggestionClick = (item) => {
    navigate(`/items/${item.id}`);
    setShowSuggestions(false);
    setSearchQuery('');
  };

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
    <nav
      style={{
        background: 'var(--bg-surface)',
        borderBottom: '0.5px solid var(--border)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 16px',
          height: '56px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        {/* Logo */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            textDecoration: 'none',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              width: '28px',
              height: '28px',
              background: 'var(--accent)',
              borderRadius: '7px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
            }}
          >
            🎓
          </div>
          <span
            style={{
              fontSize: '14px',
              fontWeight: 600,
              color: 'var(--text-primary)',
              letterSpacing: '0.04em',
            }}
          >
            KAMPUS{' '}
            <span style={{ color: 'var(--accent)', fontWeight: 400 }}>
              KART
            </span>
          </span>
        </Link>

        {/* Search Bar */}
        <div
          ref={searchRef}
          style={{ flex: 1, position: 'relative', maxWidth: '480px' }}
        >
          <form onSubmit={handleSearchSubmit}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                height: '34px',
                background: 'var(--bg-base)',
                border: '0.5px solid var(--border)',
                borderRadius: '20px',
                padding: '0 12px',
                gap: '8px',
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="var(--text-muted)"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
              <input
                type="text"
                placeholder="Search items..."
                value={searchQuery}
                onChange={handleSearchInput}
                style={{
                  flex: 1,
                  border: 'none',
                  background: 'transparent',
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                  outline: 'none',
                }}
              />
            </div>
          </form>

          {/* Autocomplete Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div
              style={{
                position: 'absolute',
                top: '38px',
                left: 0,
                right: 0,
                background: 'var(--bg-surface)',
                border: '0.5px solid var(--border)',
                borderRadius: '12px',
                overflow: 'hidden',
                zIndex: 200,
              }}
            >
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSuggestionClick(item)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    borderBottom: '0.5px solid var(--border)',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--bg-tint)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  {item.images?.[0] ? (
                    <img
                      src={item.images[0]}
                      alt=""
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        objectFit: 'cover',
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '6px',
                        background: 'var(--bg-tint)',
                      }}
                    />
                  )}
                  <div>
                    <p
                      style={{
                        fontSize: '13px',
                        color: 'var(--text-primary)',
                        margin: 0,
                      }}
                    >
                      {item.title}
                    </p>
                    <p
                      style={{
                        fontSize: '11px',
                        color: 'var(--text-muted)',
                        margin: 0,
                      }}
                    >
                      {item.buyPrice
                        ? `₹${item.buyPrice.toLocaleString('en-IN')}`
                        : `₹${item.rentPrice} ${item.rentUnit === 'PER_DAY' ? '/day' : '/week'}`}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Actions */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginLeft: 'auto',
          }}
        >
          {/* Theme Toggle */}
          <button
            onClick={toggle}
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              background: 'var(--bg-tint)',
              border: '0.5px solid var(--border-green)',
              cursor: 'pointer',
              fontSize: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          {isAuthenticated ? (
            <>
              {/* Add Item Button */}
              <button
                onClick={() => navigate('/items/new')}
                style={{
                  height: '32px',
                  padding: '0 14px',
                  background: 'var(--accent)',
                  border: 'none',
                  borderRadius: '20px',
                  color: '#fff',
                  fontSize: '12px',
                  fontWeight: 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span style={{ fontSize: '14px' }}>+</span>
                <span className="hidden sm:inline">Add Item</span>
              </button>

              {/* Notifications */}
              <button
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  background: 'var(--bg-tint)',
                  border: '0.5px solid var(--border-green)',
                  cursor: 'pointer',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2"
                >
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
              </button>

              {/* Profile Avatar */}
              <div ref={profileRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowProfileMenu((p) => !p)}
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--accent-light)',
                    border: '2px solid var(--accent)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px',
                    fontWeight: 600,
                    color: 'var(--accent-dark)',
                  }}
                >
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </button>

                {showProfileMenu && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '38px',
                      right: 0,
                      background: 'var(--bg-surface)',
                      border: '0.5px solid var(--border)',
                      borderRadius: '12px',
                      minWidth: '180px',
                      overflow: 'hidden',
                      zIndex: 200,
                    }}
                  >
                    <div
                      style={{
                        padding: '12px 14px',
                        borderBottom: '0.5px solid var(--border)',
                      }}
                    >
                      <p
                        style={{
                          fontSize: '13px',
                          fontWeight: 500,
                          color: 'var(--text-primary)',
                          margin: 0,
                        }}
                      >
                        {user?.name}
                      </p>
                      <p
                        style={{
                          fontSize: '11px',
                          color: 'var(--text-muted)',
                          margin: 0,
                        }}
                      >
                        {user?.memberId}
                      </p>
                    </div>
                    {[
                      { label: 'My Listings', path: '/my-items' },
                      { label: 'Orders', path: '/orders' },
                      { label: 'Wallet', path: '/wallet' },
                      { label: 'Profile', path: '/profile' },
                      { label: 'Settings', path: '/settings' },
                      { label: 'Help', path: '/help' },
                    ].map((item) => (
                      <button
                        key={item.path}
                        onClick={() => {
                          navigate(item.path);
                          setShowProfileMenu(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '10px 14px',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '13px',
                          color: 'var(--text-primary)',
                          textAlign: 'left',
                          borderBottom: '0.5px solid var(--border)',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'var(--bg-tint)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'transparent';
                        }}
                      >
                        {item.label}
                      </button>
                    ))}
                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '13px',
                        color: '#ef4444',
                        textAlign: 'left',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--bg-tint)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <button
              onClick={() => navigate('/auth')}
              style={{
                height: '32px',
                padding: '0 16px',
                background: 'var(--accent)',
                border: 'none',
                borderRadius: '20px',
                color: '#fff',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;