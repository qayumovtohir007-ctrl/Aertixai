interface AertixLogoProps {
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AertixLogo({
  showWordmark = true,
  size = 'md',
  className = '',
}: AertixLogoProps) {
  const iconSize = size === 'sm' ? 24 : size === 'lg' ? 36 : 28;
  const textSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-[17px]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="aertixGradPrimary" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7865FF" />
            <stop offset="100%" stopColor="#23C8E8" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="32" height="32" rx="9" fill="url(#aertixGradPrimary)" fillOpacity="0.14" stroke="url(#aertixGradPrimary)" strokeWidth="1.5" />
        <path d="M18 7.5L27.5 27.5H23.1L18 16.4L12.9 27.5H8.5L18 7.5Z" fill="url(#aertixGradPrimary)" />
        <path d="M14.6 22.8H21.4L19.8 25.8H16.2L14.6 22.8Z" fill="#23C8E8" />
      </svg>
      {showWordmark && (
        <span className={`font-display font-bold tracking-tight text-[var(--text-primary)] ${textSize}`}>
          AERTIX <span className="text-[#7865FF] dark:text-[#23C8E8]">AI</span>
        </span>
      )}
    </span>
  );
}
