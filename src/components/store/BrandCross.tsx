export function BrandCross({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="10" fill="url(#carbonGrad)" stroke="rgba(249,115,22,0.45)" strokeWidth="1.5" />
      <circle cx="18" cy="18" r="9.5" stroke="#F97316" strokeWidth="2.2" />
      <circle cx="18" cy="18" r="2.8" fill="#F8FAFC" />
      <path d="M9 18H15M21 18H27M18 21V27" stroke="#F8FAFC" strokeWidth="2.2" strokeLinecap="round" />
      <defs>
        <linearGradient id="carbonGrad" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1E2430" />
          <stop offset="1" stopColor="#090B0E" />
        </linearGradient>
      </defs>
    </svg>
  );
}
