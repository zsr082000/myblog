import Link from "next/link";
import { NoteForm } from "@/components/admin/NoteForm";

export const metadata = { title: "新增笔记" };

export default function NewNotePage() {
  return (
    <div>
      <Link href="/admin/notes" className="text-xs text-ink/50 hover:text-accent">
        ← 返回笔记管理
      </Link>
      <h1 className="mt-4 mb-6 font-serif text-2xl font-medium text-ink">新增笔记</h1>
      <div className="max-w-3xl">
        <NoteForm />
      </div>
    </div>
  );
}
