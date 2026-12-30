"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export type ProfileInitial = {
  displayName: string;
  bio: string;
  readingPreferences: string;
  contact: string;
};

export function ProfileForm({ initial }: { initial: ProfileInitial }) {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error?.message || "保存失败");
        return;
      }
      setSaved(true);
      router.refresh();
    } catch {
      setError("网络异常，请稍后重试");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5 rounded-xl border border-line bg-white p-6">
      <div>
        <label className="field-label" htmlFor="displayName">昵称 *</label>
        <input
          id="displayName"
          className="field-input min-h-[44px]"
          value={form.displayName}
          onChange={(e) => setForm({ ...form, displayName: e.target.value })}
          required
        />
      </div>
      <div>
        <label className="field-label" htmlFor="bio">博主简介 *</label>
        <textarea
          id="bio"
          rows={5}
          className="field-input"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
          required
        />
      </div>
      <div>
        <label className="field-label" htmlFor="readingPreferences">读书偏好</label>
        <textarea
          id="readingPreferences"
          rows={3}
          className="field-input"
          value={form.readingPreferences}
          onChange={(e) => setForm({ ...form, readingPreferences: e.target.value })}
        />
      </div>
      <div>
        <label className="field-label" htmlFor="contact">联系方式</label>
        <input
          id="contact"
          className="field-input min-h-[44px]"
          value={form.contact}
          onChange={(e) => setForm({ ...form, contact: e.target.value })}
        />
      </div>

      {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      {saved && <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">已保存，前台「关于我」同步更新。</p>}

      <button type="submit" disabled={saving} className="btn-primary min-h-[44px]">
        {saving ? "保存中…" : "保存关于我"}
      </button>
    </form>
  );
}
