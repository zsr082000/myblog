import { destroySession, getSessionAdmin } from "@/lib/auth";
import { fail, ok } from "@/lib/api-response";

export async function POST() {
  const admin = await getSessionAdmin();
  if (!admin) return fail("UNAUTHORIZED", "请先登录", 401);
  await destroySession();
  return ok({ loggedOut: true });
}
