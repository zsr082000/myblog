import { getSessionAdmin } from "@/lib/auth";
import { ok } from "@/lib/api-response";

export async function GET() {
  const admin = await getSessionAdmin();
  return ok({ loggedIn: Boolean(admin), username: admin?.username ?? null });
}
