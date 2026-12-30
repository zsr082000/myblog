export function Stars({ rating }: { rating: number }) {
  const value = Math.max(1, Math.min(5, Math.round(rating)));
  return (
    <span className="inline-flex items-center gap-1" aria-label={`评分 ${value} 分（满分 5 分）`}>
      <span className="text-accent tracking-tight" aria-hidden="true">
        {"★".repeat(value)}
        <span className="text-ink/20">{"★".repeat(5 - value)}</span>
      </span>
      <span className="text-xs text-ink/50">{value}.0</span>
    </span>
  );
}
