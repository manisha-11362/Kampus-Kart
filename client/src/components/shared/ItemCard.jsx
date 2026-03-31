import { useNavigate } from 'react-router-dom';
import { formatPrice, formatCampus, formatCondition } from '../../utils/formatters';

const TypeBadge = ({ type }) => {
  const styles = {
    BUY: { bg: 'var(--tag-sell-bg)', color: 'var(--tag-sell-text)', label: 'BUY' },
    RENT: { bg: 'var(--tag-rent-bg)', color: 'var(--tag-rent-text)', label: 'RENT' },
    BOTH: { bg: 'var(--tag-sell-bg)', color: 'var(--tag-sell-text)', label: 'BUY + RENT' },
  };

  const s = styles[type] || styles.BUY;

  return (
    <span
      style={{
        background: s.bg,
        color: s.color,
        fontSize: '9px',
        fontWeight: 600,
        padding: '3px 7px',
        borderRadius: '4px',
        letterSpacing: '0.04em',
      }}
    >
      {s.label}
    </span>
  );
};

const ConditionDot = ({ condition }) => {
  const colors = {
    LIKE_NEW: '#22c55e',
    GOOD: '#f59e0b',
    FAIR: '#ef4444',
  };

  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
      <span
        style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: colors[condition] || '#888',
          display: 'inline-block',
          flexShrink: 0,
        }}
      />
      <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
        {formatCondition(condition)}
      </span>
    </span>
  );
};

const ItemCard = ({ item }) => {
  const navigate = useNavigate();

  const displayPrice = () => {
    if (item.type === 'BUY') return formatPrice(item.buyPrice);
    if (item.type === 'RENT') {
      return `${formatPrice(item.rentPrice)} ${item.rentUnit === 'PER_DAY' ? '/day' : '/week'}`;
    }
    if (item.type === 'BOTH') {
      return formatPrice(item.buyPrice);
    }
    return '';
  };

  return (
    <div
      onClick={() => navigate(`/items/${item.id}`)}
      style={{
        background: 'var(--bg-surface)',
        border: '0.5px solid var(--border)',
        borderRadius: '12px',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'transform 0.15s ease, border-color 0.15s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.borderColor = 'var(--border-green)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'var(--border)';
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', paddingTop: '75%', background: 'var(--bg-tint)' }}>
        {item.images?.[0] ? (
          <img
            src={item.images[0]}
            alt={item.title}
            style={{
              position: 'absolute',
              top: 0, left: 0,
              width: '100%', height: '100%',
              objectFit: 'cover',
            }}
            loading="lazy"
          />
        ) : (
          <div
            style={{
              position: 'absolute',
              top: 0, left: 0,
              width: '100%', height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '32px',
            }}
          >
            📦
          </div>
        )}
        <div style={{ position: 'absolute', top: '8px', left: '8px' }}>
          <TypeBadge type={item.type} />
        </div>
      </div>

      {/* Body */}
      {/* Body */}
      <div style={{ padding: '10px 10px 12px' }}>
        <p
          style={{
            fontSize: '12px',
            fontWeight: 500,
            color: 'var(--text-primary)',
            margin: '0 0 4px',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {item.title}
        </p>
        <p
          style={{
            fontSize: '13px',
            fontWeight: 600,
            color: 'var(--accent)',
            margin: '0 0 4px',
          }}
        >
          {displayPrice()}
        </p>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <ConditionDot condition={item.condition} />
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
            {formatCampus(item.campusLocation)}
          </span>
        </div>
        <p
          style={{
            fontSize: '9px',
            color: 'var(--text-muted)',
            margin: '6px 0 0',
            letterSpacing: '0.04em',
          }}
        >
          {item.id}
        </p>
      </div>
    </div>
  );
};

export default ItemCard;