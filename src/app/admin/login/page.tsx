import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/auth";
import { LoginForm } from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "管理员登录" };

export default async function AdminLoginPage() {
  const admin = await getSessionAdmin();
  if (admin) redirect("/admin");

  return (
    <div className="mx-auto max-w-sm py-12">
      <div className="rounded-xl border border-line bg-white p-7">
        <p className="text-xs tracking-widest text-accent">ADMIN</p>
        <h1 className="mt-2 font-serif text-2xl font-medium text-ink">管理后台登录</h1>
        <p className="mt-2 text-xs text-ink/50">仅博主账号可登录，访客无需登录即可浏览。</p>
        <div className="mt-7">
          <Suspense fallback={<p className="text-sm text-ink/50">加载中…</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
