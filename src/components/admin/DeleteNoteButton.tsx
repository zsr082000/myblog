"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteNoteButton({ id, title }: { id: number; title: string }) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const json = await res.json();
        setError(json.error?.message || "删除失败");
        setLoading(false);
        return;
      }
      setConfirmOpen(false);
      router.refresh();
    } catch {
      setError("网络异常，请重试");
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        className="min-h-[44px] rounded-lg px-3 text-sm text-red-700 hover:bg-red-50"
      >
        删除
      </button>

      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-lg">
            <h3 className="font-serif text-lg text-ink">确认删除这篇笔记？</h3>
            <p className="mt-2 text-sm text-ink/60">
              「{title}」删除后将从列表与前台同时移除，且不可恢复。
            </p>
            {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="btn-secondary min-h-[44px]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={remove}
                disabled={loading}
                className="inline-flex min-h-[44px] items-center rounded-lg bg-red-700 px-4 text-sm text-white hover:bg-red-800 disabled:opacity-50"
              >
                {loading ? "删除中…" : "确认删除"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
