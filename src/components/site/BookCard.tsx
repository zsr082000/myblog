import Link from "next/link";
import { Stars } from "@/components/ui/Stars";

export type BookCardData = {
  id: number;
  title: string;
  author: string;
  noteCount: number;
  avgRating: number | null;
};

export function BookCard({ book }: { book: BookCardData }) {
  return (
    <Link
      href={`/books/${book.id}`}
      className="group flex h-full flex-col justify-between rounded-xl border border-line bg-white p-5 transition-colors hover:border-accent/60 hover:shadow-sm"
    >
      <div>
        <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-paper font-serif text-base text-accent">
          书
        </div>
        <h3 className="font-serif text-lg font-medium text-ink group-hover:text-accent">
          《{book.title}》
        </h3>
        <p className="mt-1 text-xs text-ink/60">{book.author}</p>
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-line pt-3 text-xs text-ink/60">
        <span>{book.noteCount} 篇笔记</span>
        {book.avgRating !== null && <Stars rating={book.avgRating} />}
      </div>
    </Link>
  );
}
