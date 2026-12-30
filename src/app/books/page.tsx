import { listBooksWithCounts } from "@/lib/notes";
import { BookCard } from "@/components/site/BookCard";
import { EmptyState } from "@/components/site/EmptyState";

export const dynamic = "force-dynamic";
export const metadata = { title: "书籍分类" };

export default async function BooksPage() {
  const books = await listBooksWithCounts(true);

  return (
    <div>
      <section className="mb-10 border-b border-line pb-8">
        <p className="text-xs tracking-widest text-accent">BOOK SHELF</p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-ink">书籍分类</h1>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-ink/60">
          按具体书籍聚合笔记。同一本书读了几遍、写下几段心得，都收在同一个书架格里。
        </p>
      </section>

      {books.length === 0 ? (
        <EmptyState title="书架上还没有书" hint="发布第一篇读书笔记后，这里会自动出现对应的书籍。" />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
