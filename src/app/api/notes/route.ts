import { getSessionAdmin } from "@/lib/auth";
import { listPublishedNotes, createNote } from "@/lib/notes";
import { noteInputSchema } from "@/lib/validation";
import { fail, handleApiError, ok } from "@/lib/api-response";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get("page") || "1");
    const result = await listPublishedNotes(page);
    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return fail("UNAUTHORIZED", "请先登录", 401);

  try {
    const input = noteInputSchema.parse(await request.json());
    const note = await createNote(input);
    return ok(note, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
