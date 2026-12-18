import cx from '../../lib/cx'

const variants = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 active:bg-brand-800',
  secondary:
    'border border-line bg-surface text-ink-soft hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700',
  subtle: 'bg-brand-50 text-brand-700 hover:bg-brand-100',
  ghost: 'text-ink-muted hover:bg-brand-50 hover:text-brand-700',
}

const sizes = {
  sm: 'h-9 gap-1.5 px-3 text-[13px]',
  md: 'h-10 gap-2 px-4 text-sm',
  lg: 'h-11 gap-2 px-5 text-sm',
}

export function buttonStyles({ variant = 'primary', size = 'md', className = '' } = {}) {
  return cx(
    'inline-flex items-center justify-center rounded-lg font-semibold transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-55',
    variants[variant],
    sizes[size],
    className,
  )
}

export default function Button({
  as: Tag = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}) {
  return (
    <Tag className={buttonStyles({ variant, size, className })} {...rest}>
      {children}
    </Tag>
  )
}
