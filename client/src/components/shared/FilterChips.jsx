const FilterChips = ({ filters, active, onChange }) => {
  return (
    <div
      style={{
        display: 'flex',
        gap: '6px',
        overflowX: 'auto',
        paddingBottom: '4px',
      }}
    >
      {filters.map((filter) => (
        <button
          key={filter.value}
          onClick={() => onChange(filter.value)}
          style={{
            height: '28px',
            padding: '0 14px',
            borderRadius: '6px',
            fontSize: '12px',
            fontWeight: active === filter.value ? 500 : 400,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            transition: 'all 0.15s ease',
            background: active === filter.value
              ? 'var(--accent-light)'
              : 'transparent',
            color: active === filter.value
              ? 'var(--accent-dark)'
              : 'var(--text-muted)',
            border: active === filter.value
              ? '0.5px solid var(--accent)'
              : '0.5px solid var(--border)',
          }}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
};

export default FilterChips;