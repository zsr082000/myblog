export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-white/70 px-6 py-16 text-center">
      <p className="font-serif text-lg text-ink/70">{title}</p>
      {hint && <p className="mt-2 text-sm text-ink/50">{hint}</p>}
    </div>
  );
}
