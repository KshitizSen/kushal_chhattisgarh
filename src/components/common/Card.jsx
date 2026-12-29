import React from 'react';

/**
 * Card component for content containers
 * @param {Object} props
 * @param {React.ReactNode} props.children - Card content
 * @param {string} props.title - Card title
 * @param {React.ReactNode} props.header - Custom header (overrides title)
 * @param {React.ReactNode} props.footer - Footer content
 * @param {string} props.variant - 'default' | 'elevated' | 'outlined' | 'filled'
 * @param {boolean} props.hover - Hover effect
 * @param {string} props.padding - 'none' | 'sm' | 'md' | 'lg'
 * @param {string} props.className - Additional CSS classes
 */
const Card = ({
  children,
  title,
  header,
  footer,
  variant = 'default',
  hover = false,
  padding = 'md',
  className = '',
  ...rest
}) => {
  const baseClasses = 'rounded-xl transition-all duration-200';

  const variantClasses = {
    default: 'border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900',
    elevated: 'border border-gray-200 bg-white shadow-[0_2px_10px_rgba(16,57,168,0.06)] dark:border-gray-800 dark:bg-gray-900',
    outlined: 'border border-gray-300/90 bg-transparent dark:border-gray-700',
    filled: 'border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900',
  };

  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-5',
  };

  const hoverClass = hover ? 'hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(16,57,168,0.12)]' : '';
  const combinedClasses = `${baseClasses} ${variantClasses[variant]} ${paddingClasses[padding]} ${hoverClass} ${className}`;

  return (
    <div className={combinedClasses} {...rest}>
      {header || (title && (
        <div className="mb-3 border-b border-gray-200/80 pb-3 dark:border-gray-800">
          <h3 className="font-heading text-[22px] font-bold leading-7 text-gray-900 dark:text-white">{title}</h3>
        </div>
      ))}

      <div>{children}</div>

      {footer && (
        <div className="mt-4 border-t border-gray-200/80 pt-4 dark:border-gray-800">
          {footer}
        </div>
      )}
    </div>
  );
};

export const CardHeader = ({ children, className = '' }) => (
  <div className={`mb-3 border-b border-gray-200/80 pb-3 dark:border-gray-800 ${className}`}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = '' }) => (
  <h3 className={`font-heading text-[22px] font-bold leading-7 text-gray-900 dark:text-white ${className}`}>
    {children}
  </h3>
);

export const CardContent = ({ children, className = '' }) => (
  <div className={className}>{children}</div>
);

export const CardFooter = ({ children, className = '' }) => (
  <div className={`mt-4 border-t border-gray-200/80 pt-4 dark:border-gray-800 ${className}`}>
    {children}
  </div>
);

export const StatCardGrid = ({ children, className = '' }) => (
  <div
    className={`grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}
  >
    {children}
  </div>
);

const STAT_TONES = {
  blue: { card: 'to-primary-50 dark:to-primary-900/20', icon: 'bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-300' },
  green: { card: 'to-success-50 dark:to-success-900/20', icon: 'bg-success-100 text-success-600 dark:bg-success-900/40 dark:text-success-300' },
  amber: { card: 'to-warning-50 dark:to-warning-900/20', icon: 'bg-warning-100 text-warning-600 dark:bg-warning-900/40 dark:text-warning-300' },
  violet: { card: 'to-accent-50 dark:to-accent-900/20', icon: 'bg-accent-100 text-accent-600 dark:bg-accent-900/40 dark:text-accent-300' },
  orange: { card: 'to-orange-50 dark:to-orange-900/20', icon: 'bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300' },
  red: { card: 'to-danger-50 dark:to-danger-900/20', icon: 'bg-danger-100 text-danger-500 dark:bg-danger-900/40 dark:text-danger-300' },
};

/**
 * Tinted number card. `icon` sits in a tile on the left, `art` is a larger drawing on the right.
 * @param {string} props.tone - 'blue' | 'green' | 'amber' | 'violet' | 'orange' | 'red'
 */
export const StatCard = ({ title, value, icon, art, description, tone = 'blue', className = '' }) => {
  const colors = STAT_TONES[tone] || STAT_TONES.blue;

  return (
    <Card
      variant="elevated"
      hover
      padding="md"
      className={`h-full bg-gradient-to-br from-white dark:from-gray-900 ${colors.card} ${className}`}
    >
      <div className="flex h-full items-start gap-3.5">
        {icon && <div className={`shrink-0 rounded-xl p-2.5 ${colors.icon}`}>{icon}</div>}
        <div className="min-w-0 flex-1">
          <p className="font-medium leading-6 text-gray-700 dark:text-gray-300">{title}</p>
          <p className="mt-1 text-3xl font-bold leading-9 text-gray-900 dark:text-white">{value}</p>
          {description && <p className="mt-1.5 text-sm text-gray-500 dark:text-gray-400">{description}</p>}
        </div>
        {art && <div className="shrink-0 self-center">{art}</div>}
      </div>
    </Card>
  );
};

export { Card };
export default Card;
