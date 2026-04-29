import { LoaderCircle } from 'lucide-react';

const variants = {
  primary:
    'bg-ink-100 text-ink-950 hover:bg-white shadow-glow border border-white/10',
  secondary:
    'bg-white/8 text-white border border-white/15 hover:bg-white/14',
  ghost: 'bg-transparent text-ink-100 hover:bg-white/6 border border-transparent',
  warm:
    'bg-sunset-400 text-white hover:bg-sunset-300 shadow-[0_16px_40px_rgba(255,138,31,0.28)]',
};

export const Button = ({ children, className = '', isLoading = false, variant = 'primary', type = 'button', ...props }) => {
  return (
    <button
      type={type}
      className={[
        'inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition duration-200 disabled:cursor-not-allowed disabled:opacity-60',
        variants[variant],
        className,
      ].join(' ')}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
};