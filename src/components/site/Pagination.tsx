import Link from "next/link";

export function Pagination({
  page,
  totalPages,
  basePath,
  query = "",
}: {
  page: number;
  totalPages: number;
  basePath: string;
  query?: string;
}) {
  if (totalPages <= 1) return null;
  const hrefFor = (p: number) => {
    const params = new URLSearchParams();
    if (p > 1) params.set("page", String(p));
    if (query) params.set("q", query);
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div className="mt-10 flex items-center justify-center gap-3 text-sm">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} className="btn-secondary min-h-[44px]">
          上一页
        </Link>
      ) : (
        <span className="btn-secondary min-h-[44px] opacity-40">上一页</span>
      )}
      <span className="text-ink/60">
        第 {page} / {totalPages} 页
      </span>
      {page < totalPages ? (
        <Link href={hrefFor(page + 1)} className="btn-secondary min-h-[44px]">
          下一页
        </Link>
      ) : (
        <span className="btn-secondary min-h-[44px] opacity-40">下一页</span>
      )}
    </div>
  );
}
