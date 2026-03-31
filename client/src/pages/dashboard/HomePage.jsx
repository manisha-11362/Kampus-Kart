import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import BottomNav from '../../components/layout/BottomNav';
import ItemCard from '../../components/shared/ItemCard';
import FilterChips from '../../components/shared/FilterChips';
import EmptyState from '../../components/shared/EmptyState';
import useAuthStore from '../../store/authStore';
import itemService from '../../services/item.service';

const typeFilters = [
  { value: 'ALL', label: 'All Items' },
  { value: 'BUY', label: 'Buy' },
  { value: 'RENT', label: 'Rent' },
  { value: 'MY', label: 'My Items' },
];

const HomePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated } = useAuthStore();

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState('ALL');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);

  const searchQuery = searchParams.get('q') || '';

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 12,
      };

      if (searchQuery) params.q = searchQuery;
      if (activeType !== 'ALL' && activeType !== 'MY') params.type = activeType;
      if (activeCategory !== 'ALL') params.categoryId = activeCategory;

      let res;
      if (activeType === 'MY' && isAuthenticated) {
        res = await itemService.getMyItems();
        setItems(res.data.data || []);
        setPagination({});
      } else {
        res = await itemService.getItems(params);
        setItems(res.data.data?.items || []);
        setPagination(res.data.data?.pagination || {});
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [page, activeType, activeCategory, searchQuery, isAuthenticated]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await itemService.getCategories();
        setCategories(res.data.data || []);
      } catch {
        setCategories([]);
      }
    };
    fetchCategories();
  }, []);

  const handleTypeChange = (val) => {
    if (val === 'MY' && !isAuthenticated) {
      navigate('/auth');
      return;
    }
    setActiveType(val);
    setPage(1);
  };

  const handleCategoryChange = (val) => {
    setActiveCategory(val);
    setPage(1);
  };

  const categoryFilters = [
    { value: 'ALL', label: 'All Categories' },
    ...categories.map((c) => ({
      value: c.id,
      label: `${c.icon} ${c.name}`,
    })),
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
      <Navbar />

      <div
        style={{
          maxWidth: '1280px',
          margin: '0 auto',
          padding: '0 16px 80px',
        }}
      >
        {/* Welcome Banner */}
        {isAuthenticated && (
          <div
            style={{
              background: 'var(--bg-tint)',
              border: '0.5px solid var(--border-green)',
              borderRadius: '12px',
              padding: '16px 20px',
              margin: '16px 0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div>
              <h2
                style={{
                  fontSize: '16px',
                  fontWeight: 500,
                  color: 'var(--text-primary)',
                  margin: '0 0 4px',
                }}
              >
                Welcome back, {user?.name?.split(' ')[0]} 👋
              </h2>
              <p
                style={{
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  margin: 0,
                }}
              >
                Browse items available on your campus
              </p>
            </div>
            <button
              onClick={() => navigate('/wallet')}
              style={{
                height: '30px',
                padding: '0 14px',
                background: 'var(--accent-light)',
                border: '0.5px solid var(--border-green)',
                borderRadius: '20px',
                fontSize: '12px',
                color: 'var(--accent-dark)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              View Wallet
            </button>
          </div>
        )}

        {/* Search Result Label */}
        {searchQuery && (
          <div style={{ margin: '16px 0 8px' }}>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
              Results for{' '}
              <strong style={{ color: 'var(--text-primary)' }}>
                "{searchQuery}"
              </strong>
            </p>
          </div>
        )}

        {/* Type Filters */}
        <div style={{ margin: '16px 0 8px' }}>
          <FilterChips
            filters={typeFilters}
            active={activeType}
            onChange={handleTypeChange}
          />
        </div>

        {/* Category Filters */}
        <div style={{ margin: '0 0 16px' }}>
          <FilterChips
            filters={categoryFilters}
            active={activeCategory}
            onChange={handleCategoryChange}
          />
        </div>

        {/* Recently Added Label */}
        {!searchQuery && (
          <p
            style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              margin: '0 0 12px',
            }}
          >
            Recently Added
          </p>
        )}

        {/* Items Grid */}
        {loading ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '12px',
            }}
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--bg-surface)',
                  border: '0.5px solid var(--border)',
                  borderRadius: '12px',
                  paddingTop: '75%',
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: 0, left: 0,
                    width: '100%', height: '100%',
                    background: 'linear-gradient(90deg, var(--bg-tint) 25%, var(--bg-base) 50%, var(--bg-tint) 75%)',
                    backgroundSize: '200% 100%',
                    animation: 'shimmer 1.5s infinite',
                  }}
                />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon="🔍"
            title={searchQuery ? 'No results found' : 'No items yet'}
            subtitle={
              searchQuery
                ? `No items match "${searchQuery}". Try a different search.`
                : 'Be the first to list an item on campus.'
            }
            action={
              isAuthenticated
                ? { label: 'List an Item', onClick: () => navigate('/items/new') }
                : { label: 'Sign Up to List', onClick: () => navigate('/auth') }
            }
          />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '12px',
            }}
          >
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '8px',
              marginTop: '24px',
            }}
          >
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              style={{
                height: '34px',
                padding: '0 16px',
                background: 'var(--bg-surface)',
                border: '0.5px solid var(--border)',
                borderRadius: '8px',
                fontSize: '13px',
                color: 'var(--text-primary)',
                cursor: page === 1 ? 'not-allowed' : 'pointer',
                opacity: page === 1 ? 0.5 : 1,
              }}
            >
              Previous
            </button>
            <span
              style={{
                height: '34px',
                padding: '0 16px',
                display: 'flex',
                alignItems: 'center',
                fontSize: '13px',
                color: 'var(--text-muted)',
              }}
            >
              {page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
              disabled={page === pagination.totalPages}
              style={{
                height: '34px',
                padding: '0 16px',
                background: 'var(--bg-surface)',
                border: '0.5px solid var(--border)',
                borderRadius: '8px',
                fontSize: '13px',
                color: 'var(--text-primary)',
                cursor: page === pagination.totalPages ? 'not-allowed' : 'pointer',
                opacity: page === pagination.totalPages ? 0.5 : 1,
              }}
            >
              Next
            </button>
          </div>
        )}
      </div>

      <BottomNav />

      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
      `}</style>
    </div>
  );
};

export default HomePage;