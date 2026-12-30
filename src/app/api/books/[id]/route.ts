import { listNotesByBook } from "@/lib/notes";
import { fail, handleApiError, ok } from "@/lib/api-response";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) return fail("NOT_FOUND", "书籍不存在", 404);
  try {
    const result = await listNotesByBook(id);
    if (!result) return fail("NOT_FOUND", "书籍不存在", 404);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
