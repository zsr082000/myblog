import Link from "next/link";
import { listPublishedNotes } from "@/lib/notes";
import { NoteCard } from "@/components/site/NoteCard";
import { EmptyState } from "@/components/site/EmptyState";
import { Pagination } from "@/components/site/Pagination";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: rawPage } = await searchParams;
  const { items, page, totalPages, total } = await listPublishedNotes(Number(rawPage || "1"));

  return (
    <div>
      <section className="mb-10 border-b border-line pb-8">
        <p className="text-xs tracking-widest text-accent">READING NOTES</p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-ink sm:text-4xl">
          把读过的书，慢慢写成笔记
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/60">
          按书归档的阅读心得。挑一本读过的书，看看自己或别人留下的句子。
        </p>
      </section>

      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-serif text-lg text-ink">最新笔记</h2>
        <span className="text-xs text-ink/50">共 {total} 篇</span>
      </div>

      {items.length === 0 ? (
        <EmptyState title="还没有已发布的笔记" hint="博主还没有整理出第一篇心得，过几天再来看看。" />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {items.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} basePath="/" />

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-white px-6 py-5">
        <div>
          <p className="font-serif text-base text-ink">想按书翻笔记？</p>
          <p className="mt-1 text-xs text-ink/60">同一本书的多次阅读心得会聚在一起</p>
        </div>
        <Link href="/books" className="btn-secondary min-h-[44px]">
          查看书籍分类 →
        </Link>
      </div>
    </div>
  );
}
