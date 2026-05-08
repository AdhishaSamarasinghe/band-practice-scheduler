import { forwardRef } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

export const Input = forwardRef(function Input(
  { label, error, className = '', hint, wrapperClassName = '', validationMessage, ...props },
  ref
) {
  const displayError = error || validationMessage;

  return (
    <label className={['flex w-full flex-col gap-2', wrapperClassName].join(' ')}>
      {label ? <span className="text-sm font-medium text-ink-50/85">{label}</span> : null}
      <input
        ref={ref}
        className={[
          'w-full rounded-2xl border border-white/10 bg-white/8 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-ink-200 focus:bg-white/12 focus:ring-2 focus:ring-ink-200/20',
          displayError ? 'border-rose-400/70 focus:ring-rose-400/20' : '',
          className,
        ].join(' ')}
        {...props}
      />
      {hint ? <span className="text-xs text-white/45">{hint}</span> : null}
      {displayError ? (
        <div className="flex items-start gap-3 rounded-xl border border-rose-400/40 bg-gradient-to-r from-rose-500/15 to-rose-400/5 px-4 py-3 backdrop-blur-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-rose-300" />
          <span className="text-sm leading-relaxed text-rose-200">{displayError}</span>
        </div>
      ) : null}
    </label>
  );
});