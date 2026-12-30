import { prisma } from "@/lib/db";
import { getSessionAdmin } from "@/lib/auth";
import { getNoteForAdmin, getNoteForVisitor, updateNote } from "@/lib/notes";
import { noteInputSchema } from "@/lib/validation";
import { fail, handleApiError, ok } from "@/lib/api-response";

type Context = { params: Promise<{ id: string }> };

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_request: Request, { params }: Context) {
  const id = parseId((await params).id);
  if (!id) return fail("NOT_FOUND", "笔记不存在", 404);

  const admin = await getSessionAdmin();
  const note = admin ? await getNoteForAdmin(id) : await getNoteForVisitor(id);
  if (!note) return fail("NOT_FOUND", "笔记不存在", 404);
  return ok(note);
}

export async function PUT(request: Request, { params }: Context) {
  const admin = await getSessionAdmin();
  if (!admin) return fail("UNAUTHORIZED", "请先登录", 401);

  const id = parseId((await params).id);
  if (!id) return fail("NOT_FOUND", "笔记不存在", 404);
  if (!(await getNoteForAdmin(id))) return fail("NOT_FOUND", "笔记不存在", 404);

  try {
    const input = noteInputSchema.parse(await request.json());
    const updated = await updateNote(id, input);
    return ok(updated);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const admin = await getSessionAdmin();
  if (!admin) return fail("UNAUTHORIZED", "请先登录", 401);

  const id = parseId((await params).id);
  if (!id) return fail("NOT_FOUND", "笔记不存在", 404);
  if (!(await getNoteForAdmin(id))) return fail("NOT_FOUND", "笔记不存在", 404);

  await prisma.note.delete({ where: { id } });
  return ok({ deleted: true });
}
