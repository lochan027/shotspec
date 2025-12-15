import Link from 'next/link'

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
      <svg
        width="36"
        height="36"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-primary"
      >
        {/* Camera lens outer ring */}
        <circle
          cx="18"
          cy="18"
          r="16"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        />
        
        {/* Camera lens inner details */}
        <circle
          cx="18"
          cy="18"
          r="10"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
          opacity="0.6"
        />
        
        {/* Aperture blades forming a "S" shape */}
        <path
          d="M 18 8 Q 25 12, 25 18 Q 25 24, 18 28 M 18 14 Q 11 18, 11 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        
        {/* JSON bracket accent */}
        <path
          d="M 28 10 L 30 10 L 30 14 M 28 26 L 30 26 L 30 22"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.8"
        />
      </svg>
      <div className="flex flex-col leading-tight">
        <span className="font-bold text-lg tracking-tight">ShotSpec</span>
        <span className="text-[10px] text-muted-foreground tracking-wide">JSON→VISUAL</span>
      </div>
    </Link>
  )
}
