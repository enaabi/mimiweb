import { useId } from 'react';

export function BrandMark({ size = 32 }: { size?: number }) {
  // 한 화면에 여러 개 그려질 수 있어 gradient id를 인스턴스마다 고유하게
  const gid = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="brand-mark">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c9ecff" />
          <stop offset="1" stopColor="#3b9fe0" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#${gid})`} />
      <path
        d="M10 38c6-6 12-6 18 0s12 6 18 0 8-4 8-4"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <circle cx="44" cy="20" r="4" fill="#fff" />
    </svg>
  );
}
