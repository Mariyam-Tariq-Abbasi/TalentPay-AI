interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-8 h-8' }: BrandMarkProps) {
  return (
    <div
      className={`${className} relative rounded-xl accent-gradient flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(99,102,241,0.35)] ring-1 ring-white/15`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="w-[18px] h-[18px] text-white"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 7h14" />
        <path d="M12 7v11" />
        <path d="M8.5 13.5l3.5 4.5 3.5-4.5" opacity="0.7" />
        <circle cx="19" cy="17" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    </div>
  );
}
