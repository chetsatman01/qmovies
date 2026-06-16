interface Props {
  rating: number;
  size?: number;
  className?: string;
}

export default function RatingCircle({ rating: rawRating, size = 44, className = '' }: Props) {
  const rating = rawRating ?? 0;
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const pct = rating / 10;
  const offset = circ * (1 - pct);
  const color = rating >= 7 ? '#22c55e' : rating >= 5 ? '#f59e0b' : '#ef4444';

  return (
    <div className={`rating-ring relative items-center justify-center ${className}`} style={{ width: size, height: size, display: 'inline-flex' }}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="rgba(0,0,0,0.6)" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth="3"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <span className="absolute text-white font-bold" style={{ fontSize: size * 0.28 }}>
        {rating.toFixed(1)}
      </span>
    </div>
  );
}
