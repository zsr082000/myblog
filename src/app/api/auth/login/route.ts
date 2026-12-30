import { prisma } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";
import { loginSchema } from "@/lib/validation";
import { fail, handleApiError, ok } from "@/lib/api-response";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = loginSchema.parse(body);
    const admin = await prisma.admin.findUnique({ where: { username: input.username } });

    if (!admin || !verifyPassword(input.password, admin.passwordHash)) {
      return fail("CONFLICT", "账号或密码错误", 401);
    }

    await createSession(admin.id);
    return ok({ username: admin.username });
  } catch (error) {
    return handleApiError(error);
  }
}
