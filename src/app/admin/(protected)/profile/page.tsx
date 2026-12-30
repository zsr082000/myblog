import { prisma } from "@/lib/db";
import { ProfileForm } from "@/components/admin/ProfileForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "关于我维护" };

export default async function AdminProfilePage() {
  const profile = await prisma.profile.findUnique({ where: { id: 1 } });
  const initial = {
    displayName: profile?.displayName || "",
    bio: profile?.bio || "",
    readingPreferences: profile?.readingPreferences || "",
    contact: profile?.contact || "",
  };

  return (
    <div>
      <h1 className="mb-2 font-serif text-2xl font-medium text-ink">关于我维护</h1>
      <p className="mb-6 text-xs text-ink/50">
        此处内容展示在前台「关于我」页面，访客只读不可编辑。
      </p>
      <div className="max-w-2xl">
        <ProfileForm initial={initial} />
      </div>
    </div>
  );
}
