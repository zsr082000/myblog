import { prisma } from "@/lib/db";
import { getSessionAdmin } from "@/lib/auth";
import { profileInputSchema } from "@/lib/validation";
import { fail, handleApiError, ok } from "@/lib/api-response";

export async function GET() {
  try {
    const profile = await prisma.profile.findUnique({ where: { id: 1 } });
    return ok(profile);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return fail("UNAUTHORIZED", "请先登录", 401);

  try {
    const input = profileInputSchema.parse(await request.json());
    const profile = await prisma.profile.upsert({
      where: { id: 1 },
      update: {
        displayName: input.displayName,
        bio: input.bio,
        readingPreferences: input.readingPreferences || null,
        contact: input.contact || null,
      },
      create: {
        id: 1,
        displayName: input.displayName,
        bio: input.bio,
        readingPreferences: input.readingPreferences || null,
        contact: input.contact || null,
      },
    });
    return ok(profile);
  } catch (error) {
    return handleApiError(error);
  }
}
