import Link from "next/link";
import { listAdminNotes } from "@/lib/notes";
import { EmptyState } from "@/components/site/EmptyState";
import { Pagination } from "@/components/site/Pagination";
import { DeleteNoteButton } from "@/components/admin/DeleteNoteButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "笔记管理" };

export default async function AdminNotesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string }>;
}) {
  const params = await searchParams;
  const { items, page, totalPages, total, q } = await listAdminNotes(
    params.q || "",
    Number(params.page || "1")
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-medium text-ink">笔记管理</h1>
          <p className="mt-1 text-xs text-ink/50">共 {total} 篇（含草稿）</p>
        </div>
        <Link href="/admin/notes/new" className="btn-primary min-h-[44px]">
          + 新增笔记
        </Link>
      </div>

      <form method="GET" action="/admin/notes" className="mb-5 flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="按书名、作者或笔记小标题搜索"
          className="field-input min-h-[44px] flex-1"
        />
        <button type="submit" className="btn-secondary min-h-[44px] whitespace-nowrap">
          搜索
        </button>
        {q && (
          <Link href="/admin/notes" className="btn-secondary min-h-[44px] whitespace-nowrap">
            清除
          </Link>
        )}
      </form>

      {items.length === 0 ? (
        <EmptyState
          title={q ? "没有找到匹配的笔记" : "还没有笔记"}
          hint={q ? "换个关键词试试" : "点击右上角「新增笔记」写下第一篇心得"}
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-line bg-paper/70 text-xs text-ink/50">
                <tr>
                  <th className="px-4 py-3 font-medium">书名 / 作者</th>
                  <th className="px-4 py-3 font-medium">笔记小标题</th>
                  <th className="px-4 py-3 font-medium">评分</th>
                  <th className="px-4 py-3 font-medium">状态</th>
                  <th className="px-4 py-3 font-medium">创建时间</th>
                  <th className="px-4 py-3 text-right font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {items.map((note) => (
                  <tr key={note.id} className="hover:bg-paper/40">
                    <td className="px-4 py-3">
                      <p className="text-ink">《{note.book.title}》</p>
                      <p className="text-xs text-ink/50">{note.book.author}</p>
                    </td>
                    <td className="px-4 py-3 text-ink/80">
                      {note.title || <span className="text-ink/40">—</span>}
                    </td>
                    <td className="px-4 py-3 text-ink/80">{note.rating} 分</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs ${
                          note.status === "published"
                            ? "bg-green-50 text-green-800"
                            : "bg-amber-50 text-amber-800"
                        }`}
                      >
                        {note.status === "published" ? "已发布" : "草稿"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink/50">
                      {note.createdAt.toLocaleDateString("zh-CN")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/admin/notes/${note.id}/edit`}
                          className="inline-flex min-h-[44px] items-center rounded-lg px-3 text-sm text-ink/70 hover:text-accent"
                        >
                          编辑
                        </Link>
                        <DeleteNoteButton
                          id={note.id}
                          title={note.title || note.book.title}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} basePath="/admin/notes" query={q} />
    </div>
  );
}
