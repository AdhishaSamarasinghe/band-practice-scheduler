import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { label, error, className = '', hint, wrapperClassName = '', ...props },
  ref
) {
  return (
    <label className={['flex w-full flex-col gap-2', wrapperClassName].join(' ')}>
      {label ? <span className="text-sm font-medium text-ink-50/85">{label}</span> : null}
      <input
        ref={ref}
        className={[
          'w-full rounded-2xl border border-white/10 bg-white/8 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-ink-200 focus:bg-white/12 focus:ring-2 focus:ring-ink-200/20',
          error ? 'border-rose-400/70 focus:ring-rose-400/20' : '',
          className,
        ].join(' ')}
        {...props}
      />
      {hint ? <span className="text-xs text-white/45">{hint}</span> : null}
      {error ? <span className="text-sm text-rose-300">{error}</span> : null}
    </label>
  );
});