"use client";

import { useRouter } from "next/navigation";

const ranges = [
  { key: "3m", label: "近 3 个月" },
  { key: "12m", label: "近 12 个月" },
  { key: "all", label: "全部" },
] as const;

export function StatsRangeTabs({ active }: { active: string }) {
  const router = useRouter();
  return (
    <div className="flex flex-wrap gap-2">
      {ranges.map((r) => (
        <button
          key={r.key}
          type="button"
          onClick={() => router.push(`/admin?range=${r.key}`)}
          className={`min-h-[44px] rounded-lg border px-3 text-xs ${
            active === r.key
              ? "border-ink bg-ink text-paper"
              : "border-line bg-white text-ink/70 hover:border-accent"
          }`}
        >
          {r.label}
        </button>
      ))}
    </div>
  );
}
