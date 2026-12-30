import { getDashboardStats, type StatsRange } from "@/lib/stats";
import { MonthlyChart } from "@/components/admin/MonthlyChart";
import { StatsRangeTabs } from "@/components/admin/StatsRangeTabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "仪表盘" };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { range: raw } = await searchParams;
  const range: StatsRange = raw === "3m" || raw === "all" ? raw : "12m";
  const stats = await getDashboardStats(range);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-ink">仪表盘</h1>
          <p className="mt-1 text-xs text-ink/50">站点内容概览</p>
        </div>
        <StatsRangeTabs active={range} />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-line bg-white p-6">
          <p className="text-xs text-ink/50">笔记总数</p>
          <p className="mt-2 font-serif text-4xl text-ink">{stats.noteCount}</p>
          <p className="mt-2 text-xs text-ink/40">与笔记管理列表条数一致</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-6">
          <p className="text-xs text-ink/50">书籍总数</p>
          <p className="mt-2 font-serif text-4xl text-ink">{stats.bookCount}</p>
          <p className="mt-2 text-xs text-ink/40">按「书名 + 作者」去重统计</p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-line bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-base text-ink">笔记创建趋势</h2>
          <span className="text-xs text-ink/50">按月统计</span>
        </div>
        <MonthlyChart data={stats.monthly} />
      </div>
    </div>
  );
}
