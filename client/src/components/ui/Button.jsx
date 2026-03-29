const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  className = '',
}) => {
  const base = `
    inline-flex items-center justify-center font-medium
    transition-all duration-200 cursor-pointer
    disabled:opacity-50 disabled:cursor-not-allowed
    focus:outline-none focus:ring-2 focus:ring-offset-1
  `;

  const variants = {
    primary: `
      bg-[var(--accent)] text-white
      hover:bg-[var(--accent-dark)]
      focus:ring-[var(--accent)]
    `,
    outline: `
      bg-transparent border border-[var(--border)]
      text-[var(--text-muted)]
      hover:bg-[var(--bg-tint)]
      focus:ring-[var(--accent)]
    `,
    ghost: `
      bg-transparent text-[var(--accent)]
      hover:bg-[var(--bg-tint)]
      focus:ring-[var(--accent)]
    `,
    danger: `
      bg-red-500 text-white
      hover:bg-red-600
      focus:ring-red-500
    `,
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 rounded-md',
    md: 'text-sm px-4 py-2 rounded-lg',
    lg: 'text-base px-6 py-3 rounded-lg',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        ${base}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
    >
      {loading ? (
        <span className="flex items-center gap-2">
          <svg
            className="animate-spin h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
          >
            <circle
              className="opacity-25"
              cx="12" cy="12" r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8v8H4z"
            />
          </svg>
          Please wait...
        </span>
      ) : children}
    </button>
  );
};

export default Button;