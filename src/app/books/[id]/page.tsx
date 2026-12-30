import Link from "next/link";
import { notFound } from "next/navigation";
import { listNotesByBook } from "@/lib/notes";
import { NoteCard } from "@/components/site/NoteCard";
import { EmptyState } from "@/components/site/EmptyState";

export const dynamic = "force-dynamic";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number((await params).id);
  const result = Number.isInteger(id) && id > 0 ? await listNotesByBook(id) : null;
  if (!result) notFound();

  return (
    <div>
      <Link href="/books" className="text-xs text-ink/50 hover:text-accent">
        ← 返回书籍分类
      </Link>

      <section className="mt-6 mb-9 border-b border-line pb-7">
        <p className="text-xs tracking-widest text-accent">BOOK NOTES</p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-ink">《{result.book.title}》</h1>
        <p className="mt-2 text-sm text-ink/60">
          {result.book.author} · 共 {result.items.length} 篇笔记
        </p>
      </section>

      {result.items.length === 0 ? (
        <EmptyState title="这本书还没有已发布的笔记" />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {result.items.map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
}
