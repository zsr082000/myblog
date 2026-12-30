import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getNoteForVisitor } from "@/lib/notes";
import { Stars } from "@/components/ui/Stars";

export const dynamic = "force-dynamic";

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number((await params).id);
  const note = Number.isInteger(id) && id > 0 ? await getNoteForVisitor(id) : null;
  if (!note) notFound();

  return (
    <article className="mx-auto max-w-3xl">
      <Link href="/" className="text-xs text-ink/50 hover:text-accent">
        ← 返回笔记列表
      </Link>

      <header className="mt-8 border-b border-line pb-7">
        <div className="flex flex-wrap items-center gap-3 text-xs text-ink/50">
          <span>{note.createdAt.toLocaleDateString("zh-CN")}</span>
          <span>·</span>
          <Stars rating={note.rating} />
        </div>
        <h1 className="mt-3 font-serif text-3xl font-medium leading-snug text-ink">
          {note.title || `《${note.book.title}》读书笔记`}
        </h1>
        <p className="mt-3 text-sm text-ink/60">
          <Link href={`/books/${note.book.id}`} className="hover:text-accent">
            《{note.book.title}》
          </Link>
          <span className="mx-2 text-ink/30">/</span>
          {note.book.author}
        </p>

        {note.tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {note.tags.map(({ tag }) => (
              <span
                key={tag.name}
                className="rounded-full bg-paper px-3 py-1 text-xs text-ink/60"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        )}
      </header>

      <div className="prose-note mt-8">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{note.content}</ReactMarkdown>
      </div>

      <div className="mt-14 border-t border-line pt-6 text-xs text-ink/50">
        <Link href={`/books/${note.book.id}`} className="hover:text-accent">
          查看《{note.book.title}》的全部笔记 →
        </Link>
      </div>
    </article>
  );
}
