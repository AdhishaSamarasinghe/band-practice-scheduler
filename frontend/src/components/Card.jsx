export const Card = ({ className = '', children, ...props }) => {
  return (
    <div
      className={[
        'rounded-[28px] border border-white/10 bg-white/8 p-6 shadow-[0_24px_80px_rgba(3,8,25,0.32)] backdrop-blur-xl',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </div>
  );
};