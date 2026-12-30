import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-xs text-ink/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>书客 · 把读过的书，慢慢写成笔记</p>
        <div className="flex gap-5">
          <Link href="/" className="hover:text-accent">笔记</Link>
          <Link href="/books" className="hover:text-accent">书籍分类</Link>
          <Link href="/about" className="hover:text-accent">关于我</Link>
          <Link href="/admin" className="hover:text-accent">管理后台</Link>
        </div>
      </div>
    </footer>
  );
}
