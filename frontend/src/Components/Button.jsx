import React from 'react';

const variants = {
  primary: `
    bg-gradient-to-r from-lavender-500 via-bubblegum-500 to-peach-500
    text-white shadow-lg
    hover:shadow-xl hover:-translate-y-0.5
    active:shadow-md active:translate-y-0
    focus:ring-4 focus:ring-lavender-300
  `,
  secondary: `
    bg-white text-lavender-700
    border-2 border-lavender-200
    hover:border-lavender-400 hover:bg-lavender-50
    active:bg-lavender-100
    focus:ring-4 focus:ring-lavender-200
  `,
  success: `
    bg-gradient-to-r from-mint-500 to-mint-600
    text-white shadow-lg
    hover:shadow-xl hover:-translate-y-0.5
    active:shadow-md active:translate-y-0
    focus:ring-4 focus:ring-mint-300
  `,
  danger: `
    bg-gradient-to-r from-coral-500 to-coral-600
    text-white shadow-lg
    hover:shadow-xl hover:-translate-y-0.5
    active:shadow-md active:translate-y-0
    focus:ring-4 focus:ring-coral-300
  `,
  ghost: `
    text-lavender-700
    hover:bg-lavender-100
    active:bg-lavender-200
    focus:ring-4 focus:ring-lavender-200
  `,
  sunshine: `
    bg-gradient-to-r from-sunshine-400 to-sunshine-500
    text-white shadow-lg
    hover:shadow-xl hover:-translate-y-0.5
    active:shadow-md active:translate-y-0
    focus:ring-4 focus:ring-sunshine-300
  `,
};

const sizes = {
  sm: 'px-4 py-2 text-sm min-h-10',
  md: 'px-6 py-3 text-base min-h-12',
  lg: 'px-8 py-4 text-lg min-h-14',
  xl: 'px-10 py-5 text-xl min-h-16',
  icon: 'p-3 min-h-12 min-w-12',
  'icon-lg': 'p-4 min-h-16 min-w-16',
};

const Button = React.forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  loading = false,
  icon: Icon,
  iconPosition = 'left',
  fullWidth = false,
  as: Component = 'button',
  ...props
}, ref) => {
  const baseStyles = `
    relative inline-flex items-center justify-center gap-2
    font-bold rounded-2xl
    transform transition-all duration-200 ease-out
    focus:outline-none
    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
    touch-target
  `;

  const widthStyles = fullWidth ? 'w-full' : '';

  return (
    <Component
      ref={ref}
      disabled={disabled || loading}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${widthStyles}
        ${className}
      `.trim().replace(/\s+/g, ' ')}
      {...props}
    >
      {/* Loading spinner */}
      {loading && (
        <svg 
          className="animate-spin h-5 w-5" 
          xmlns="http://www.w3.org/2000/svg" 
          fill="none" 
          viewBox="0 0 24 24"
        >
          <circle 
            className="opacity-25" 
            cx="12" 
            cy="12" 
            r="10" 
            stroke="currentColor" 
            strokeWidth="4"
          />
          <path 
            className="opacity-75" 
            fill="currentColor" 
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}

      {/* Icon left */}
      {Icon && iconPosition === 'left' && !loading && (
        <Icon className="w-5 h-5" />
      )}

      {/* Children */}
      {children && <span>{children}</span>}

      {/* Icon right */}
      {Icon && iconPosition === 'right' && !loading && (
        <Icon className="w-5 h-5" />
      )}

      {/* Shine effect overlay */}
      <span 
        className="absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, transparent 50%)',
        }}
      />
    </Component>
  );
});

Button.displayName = 'Button';

// Play button specific component for story player
export const PlayButton = ({ playing, onClick, className = '', size = 'lg' }) => {
  const sizeStyles = {
    md: 'w-14 h-14',
    lg: 'w-20 h-20 md:w-24 md:h-24',
    xl: 'w-24 h-24 md:w-28 md:h-28',
  };

  return (
    <button
      onClick={onClick}
      className={`
        relative flex items-center justify-center
        ${sizeStyles[size]}
        bg-gradient-to-br from-mint-400 to-mint-600
        rounded-full shadow-xl
        transform transition-all duration-300
        hover:scale-110 hover:shadow-2xl hover:from-mint-500 hover:to-mint-700
        active:scale-95
        focus:outline-none focus:ring-4 focus:ring-mint-300
        ${className}
      `}
      aria-label={playing ? 'Pause' : 'Play'}
    >
      {/* Inner glow */}
      <span className="absolute inset-2 rounded-full bg-gradient-to-br from-white/30 to-transparent" />
      
      {/* Icon */}
      {playing ? (
        <svg className="w-8 h-8 md:w-10 md:h-10 text-white relative z-10" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16" rx="1" />
          <rect x="14" y="4" width="4" height="16" rx="1" />
        </svg>
      ) : (
        <svg className="w-8 h-8 md:w-10 md:h-10 text-white relative z-10 ml-1" viewBox="0 0 24 24" fill="currentColor">
          <path d="M8 5v14l11-7z" />
        </svg>
      )}
    </button>
  );
};

export default Button;

