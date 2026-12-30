import { prisma } from "@/lib/db";
import { EmptyState } from "@/components/site/EmptyState";

export const dynamic = "force-dynamic";
export const metadata = { title: "关于我" };

export default async function AboutPage() {
  const profile = await prisma.profile.findUnique({ where: { id: 1 } });

  return (
    <div className="mx-auto max-w-2xl">
      <section className="mb-10 border-b border-line pb-8">
        <p className="text-xs tracking-widest text-accent">ABOUT</p>
        <h1 className="mt-2 font-serif text-3xl font-medium text-ink">关于我</h1>
      </section>

      {!profile ? (
        <EmptyState title="博主信息尚未完善" />
      ) : (
        <div className="space-y-7 text-sm leading-8 text-ink/80">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent/10 font-serif text-xl text-accent">
              {profile.displayName.slice(0, 1)}
            </div>
            <div>
              <p className="font-serif text-lg text-ink">{profile.displayName}</p>
              <p className="text-xs text-ink/50">书客博主</p>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-base text-ink">写在前面</h2>
            <p className="mt-2 whitespace-pre-wrap">{profile.bio}</p>
          </div>

          {profile.readingPreferences && (
            <div>
              <h2 className="font-serif text-base text-ink">读书偏好</h2>
              <p className="mt-2 whitespace-pre-wrap">{profile.readingPreferences}</p>
            </div>
          )}

          {profile.contact && (
            <div>
              <h2 className="font-serif text-base text-ink">联系</h2>
              <p className="mt-2 text-ink/70">{profile.contact}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
