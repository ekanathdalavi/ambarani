import Button from "../Button";

export default function Pager({ pagination, onPage }) {
  if (!pagination || pagination.totalPages <= 1) return null;
  const { page, totalPages, total } = pagination;
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
      <span className="text-charcoal/70">{total} items · page {page} of {totalPages}</span>
      <div className="flex gap-2">
        <Button variant="outline" className="px-4 py-1.5" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Previous
        </Button>
        <Button variant="outline" className="px-4 py-1.5" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}