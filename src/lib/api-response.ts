import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ data }, { status });
}

export function fail(code: string, message: string, status: number) {
  return NextResponse.json({ error: { code, message } }, { status });
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    const first = error.errors[0];
    return fail("VALIDATION_ERROR", first?.message || "输入不合法", 400);
  }
  console.error("[API ERROR]", error);
  return fail("INTERNAL_ERROR", "服务器开小差了，请稍后重试", 500);
}
