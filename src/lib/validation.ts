import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "请输入账号"),
  password: z.string().min(1, "请输入密码"),
});

export const noteInputSchema = z.object({
  bookTitle: z.string().trim().min(1, "请填写书名").max(100, "书名不能超过 100 字"),
  author: z.string().trim().min(1, "请填写作者").max(50, "作者不能超过 50 字"),
  title: z.string().trim().max(100, "笔记小标题不能超过 100 字").optional().default(""),
  tags: z
    .array(z.string().trim().min(1).max(30))
    .min(1, "请至少填写一个标签")
    .max(10, "最多 10 个标签"),
  content: z.string().trim().min(1, "请填写正文"),
  rating: z.coerce.number().int().min(1, "评分最低 1 分").max(5, "评分最高 5 分"),
  status: z.enum(["published", "draft"]).default("published"),
});

export const profileInputSchema = z.object({
  displayName: z.string().trim().min(1, "请填写昵称").max(50),
  bio: z.string().trim().min(1, "请填写简介"),
  readingPreferences: z.string().trim().max(500).optional().default(""),
  contact: z.string().trim().max(100).optional().default(""),
});

export function parseTagsInput(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[,，、\s]+/)
        .map((s) => s.trim())
        .filter(Boolean)
    )
  );
}
