"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type NoteFormInitial = {
  bookTitle: string;
  author: string;
  title: string;
  tags: string;
  content: string;
  rating: number;
  status: "published" | "draft";
};

export function NoteForm({
  initial,
  noteId,
}: {
  initial?: NoteFormInitial;
  noteId?: number;
}) {
  const router = useRouter();
  const [form, setForm] = useState<NoteFormInitial>(
    initial ?? {
      bookTitle: "",
      author: "",
      title: "",
      tags: "",
      content: "",
      rating: 5,
      status: "published",
    }
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const update = <K extends keyof NoteFormInitial>(key: K, value: NoteFormInitial[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      const payload = {
        bookTitle: form.bookTitle.trim(),
        author: form.author.trim(),
        title: form.title.trim(),
        tags: form.tags
          .split(/[,，、\s]+/)
          .map((s) => s.trim())
          .filter(Boolean),
        content: form.content.trim(),
        rating: Number(form.rating),
        status: form.status,
      };
      const res = await fetch(noteId ? `/api/notes/${noteId}` : "/api/notes", {
        method: noteId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error?.message || "保存失败，请检查填写内容");
        return;
      }
      router.push("/admin/notes");
      router.refresh();
    } catch {
      setError("网络异常，请稍后重试");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6 rounded-xl border border-line bg-white p-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="bookTitle">书名 *</label>
          <input
            id="bookTitle"
            className="field-input min-h-[44px]"
            value={form.bookTitle}
            onChange={(e) => update("bookTitle", e.target.value)}
            placeholder="例如：活着"
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="author">作者 *</label>
          <input
            id="author"
            className="field-input min-h-[44px]"
            value={form.author}
            onChange={(e) => update("author", e.target.value)}
            placeholder="例如：余华"
            required
          />
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="title">笔记小标题（可选）</label>
        <input
          id="title"
          className="field-input min-h-[44px]"
          value={form.title}
          onChange={(e) => update("title", e.target.value)}
          placeholder="留空则以书名作为标题"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className="field-label" htmlFor="tags">标签 *（用逗号或空格分隔）</label>
          <input
            id="tags"
            className="field-input min-h-[44px]"
            value={form.tags}
            onChange={(e) => update("tags", e.target.value)}
            placeholder="文学, 生命力"
            required
          />
        </div>
        <div>
          <label className="field-label" htmlFor="rating">评分 *（1—5 分）</label>
          <select
            id="rating"
            className="field-input min-h-[44px]"
            value={form.rating}
            onChange={(e) => update("rating", Number(e.target.value))}
          >
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} 分</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="field-label" htmlFor="content">正文 *（支持 Markdown）</label>
        <textarea
          id="content"
          rows={12}
          className="field-input font-mono text-[13px] leading-6"
          value={form.content}
          onChange={(e) => update("content", e.target.value)}
          placeholder="写下你的读书心得…"
          required
        />
      </div>

      <div>
        <span className="field-label">发布状态</span>
        <div className="flex flex-wrap gap-3">
          {(["published", "draft"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => update("status", status)}
              className={`min-h-[44px] rounded-lg border px-4 text-sm ${
                form.status === status
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-white text-ink/70"
              }`}
            >
              {status === "published" ? "发布（前台可见）" : "草稿（仅后台可见）"}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5">
        <button type="submit" disabled={saving} className="btn-primary min-h-[44px]">
          {saving ? "保存中…" : noteId ? "保存修改" : "保存笔记"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/notes")}
          className="btn-secondary min-h-[44px]"
        >
          取消
        </button>
      </div>
    </form>
  );
}
