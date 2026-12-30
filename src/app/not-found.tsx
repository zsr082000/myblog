import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <p className="font-serif text-5xl text-accent/40">404</p>
      <h1 className="mt-4 font-serif text-xl text-ink">笔记不存在</h1>
      <p className="mt-2 text-sm text-ink/60">这篇笔记可能已被删除，或尚未发布。</p>
      <Link href="/" className="btn-primary mt-7 inline-flex min-h-[44px]">
        返回首页
      </Link>
    </div>
  );
}
