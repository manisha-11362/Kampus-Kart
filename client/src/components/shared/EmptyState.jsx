const EmptyState = ({ icon = '📦', title, subtitle, action }) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 24px',
        gap: '12px',
        textAlign: 'center',
      }}
    >
      <span style={{ fontSize: '48px' }}>{icon}</span>
      <h3
        style={{
          fontSize: '16px',
          fontWeight: 500,
          color: 'var(--text-primary)',
          margin: 0,
        }}
      >
        {title}
      </h3>
      {subtitle && (
        <p
          style={{
            fontSize: '13px',
            color: 'var(--text-muted)',
            margin: 0,
            maxWidth: '280px',
            lineHeight: 1.6,
          }}
        >
          {subtitle}
        </p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          style={{
            marginTop: '8px',
            height: '36px',
            padding: '0 20px',
            background: 'var(--accent)',
            border: 'none',
            borderRadius: '8px',
            color: '#fff',
            fontSize: '13px',
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          {action.label}
        </button>
      )}
    </div>
  );
};

export default EmptyState;