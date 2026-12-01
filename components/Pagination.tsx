import Link from "next/link";

export function Pagination({
  page,
  pageSize,
  total,
}: {
  page: number;
  pageSize: number;
  total: number;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages === 1) return null;

  return (
    <nav className="pagination" aria-label="Pages">
      {page > 1 ? <Link href={`/?page=${page - 1}`}>← Previous</Link> : <span />}
      <span className="muted">
        Page {page} of {pages}
      </span>
      {page < pages ? <Link href={`/?page=${page + 1}`}>Next →</Link> : <span />}
    </nav>
  );
}
