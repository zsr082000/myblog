import Link from "next/link";
import { notFound } from "next/navigation";
import { getNoteForAdmin } from "@/lib/notes";
import { NoteForm } from "@/components/admin/NoteForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "编辑笔记" };

export default async function EditNotePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = Number((await params).id);
  const note = Number.isInteger(id) && id > 0 ? await getNoteForAdmin(id) : null;
  if (!note) notFound();

  const initial = {
    bookTitle: note.book.title,
    author: note.book.author,
    title: note.title || "",
    tags: note.tags.map(({ tag }) => tag.name).join(", "),
    content: note.content,
    rating: note.rating,
    status: (note.status === "draft" ? "draft" : "published") as "published" | "draft",
  };

  return (
    <div>
      <Link href="/admin/notes" className="text-xs text-ink/50 hover:text-accent">
        ← 返回笔记管理
      </Link>
      <h1 className="mt-4 mb-6 font-serif text-2xl font-medium text-ink">编辑笔记</h1>
      <div className="max-w-3xl">
        <NoteForm initial={initial} noteId={note.id} />
      </div>
    </div>
  );
}
