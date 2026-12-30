import { getSessionAdmin } from "@/lib/auth";
import { getDashboardStats, type StatsRange } from "@/lib/stats";
import { fail, handleApiError, ok } from "@/lib/api-response";

export async function GET(request: Request) {
  const admin = await getSessionAdmin();
  if (!admin) return fail("UNAUTHORIZED", "请先登录", 401);

  try {
    const { searchParams } = new URL(request.url);
    const raw = searchParams.get("range");
    const range: StatsRange = raw === "3m" || raw === "all" ? raw : "12m";
    return ok(await getDashboardStats(range));
  } catch (error) {
    return handleApiError(error);
  }
}
