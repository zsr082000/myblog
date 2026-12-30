import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { LogoutButton } from "@/components/admin/LogoutButton";

export const dynamic = "force-dynamic";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getSessionAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-serif text-lg text-ink">管理后台</span>
          <AdminNav />
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-ink/50 sm:inline">{admin.username}</span>
          <LogoutButton />
          <Link href="/" className="btn-secondary min-h-[44px] text-xs">
            查看前台
          </Link>
        </div>
      </div>
      {children}
    </div>
  );
}
