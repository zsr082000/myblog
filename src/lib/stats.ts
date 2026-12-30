import { prisma } from "@/lib/db";

export type StatsRange = "3m" | "12m" | "all";

export async function getDashboardStats(range: StatsRange = "12m") {
  const [noteCount, bookCount, notes] = await Promise.all([
    prisma.note.count(),
    prisma.book.count(),
    prisma.note.findMany({ select: { createdAt: true } }),
  ]);

  const now = new Date();
  const labels: string[] = [];

  if (range === "all") {
    const seen = new Set<string>();
    for (const note of notes) {
      const key = `${note.createdAt.getFullYear()}-${String(note.createdAt.getMonth() + 1).padStart(2, "0")}`;
      seen.add(key);
    }
    labels.push(...Array.from(seen).sort());
    if (labels.length === 0) {
      labels.push(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
    }
  } else {
    const months = range === "3m" ? 3 : 12;
    for (let i = months - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      labels.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
    }
  }

  const counts = new Map<string, number>(labels.map((label) => [label, 0]));
  for (const note of notes) {
    const key = `${note.createdAt.getFullYear()}-${String(note.createdAt.getMonth() + 1).padStart(2, "0")}`;
    const current = counts.get(key);
    if (current !== undefined) counts.set(key, current + 1);
  }

  return {
    noteCount,
    bookCount,
    range,
    monthly: labels.map((label) => ({ label, count: counts.get(label) || 0 })),
  };
}
