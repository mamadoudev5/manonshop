/** Etoiles en lecture seule. value peut etre decimal (ex. 4,3). */
export function Stars({
  value,
  className = "text-base",
}: {
  value: number;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span
      className={`relative inline-block leading-none ${className}`}
      role="img"
      aria-label={`Note : ${value.toFixed(1).replace(".", ",")} sur 5`}
    >
      <span className="text-line">★★★★★</span>
      <span
        className="absolute inset-y-0 left-0 overflow-hidden whitespace-nowrap text-amber-500"
        style={{ width: `${pct}%` }}
      >
        ★★★★★
      </span>
    </span>
  );
}
