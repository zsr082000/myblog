import Link from "next/link";
import { Stars } from "@/components/ui/Stars";

export type NoteCardData = {
  id: number;
  title: string | null;
  content: string;
  rating: number;
  createdAt: Date;
  book: { title: string; author: string };
  tags: { tag: { name: string } }[];
};

function excerpt(content: string): string {
  return content
    .replace(/[#>*`\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 76);
}

export function NoteCard({ note }: { note: NoteCardData }) {
  return (
    <Link
      href={`/notes/${note.id}`}
      className="group flex h-full flex-col rounded-xl border border-line bg-white p-5 transition-colors hover:border-accent/60 hover:shadow-sm"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs text-ink/50">
          {note.createdAt.toLocaleDateString("zh-CN")}
        </span>
        <Stars rating={note.rating} />
      </div>

      <h3 className="font-serif text-lg font-medium text-ink group-hover:text-accent">
        {note.title || note.book.title}
      </h3>
      <p className="mt-1 text-xs text-ink/60">
        《{note.book.title}》 · {note.book.author}
      </p>
      <p className="mt-3 line-clamp-3 flex-1 text-sm leading-6 text-ink/70">
        {excerpt(note.content)}
      </p>

      {note.tags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {note.tags.map(({ tag }) => (
            <span
              key={tag.name}
              className="rounded-full bg-paper px-2.5 py-0.5 text-xs text-ink/60"
            >
              #{tag.name}
            </span>
          ))}
        </div>
      )}
    </Link>
  );
}
