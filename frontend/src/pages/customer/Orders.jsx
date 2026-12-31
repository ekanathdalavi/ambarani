import { useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import Button from "../../components/Button";
import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import SectionHeading from "../../components/SectionHeading";
import useApi from "../../hooks/useApi";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { listOrders } from "../../services/orderService";
import { formatPrice } from "../../utils/format";
import { cardImage } from "../../utils/media";
import { formatDate } from "../../utils/orders";

export default function Orders() {
  useDocumentTitle("My Orders");
  const [page, setPage] = useState(1);
  const { data, error, retry } = useApi(() => listOrders(page), `orders-${page}`);

  const goTo = (n) => {
    setPage(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <Container className="py-8 md:py-12">
      <SectionHeading eyebrow="My account" title="My Orders" />

      <div className="mx-auto max-w-3xl">
        {error ? (
          <ErrorState message={error} onRetry={retry} />
        ) : !data ? (
          <div className="space-y-4" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-32 animate-pulse rounded-lg bg-cream/70" />
            ))}
          </div>
        ) : data.orders.length === 0 ? (
          <div className="py-14 text-center">
            <Package size={48} className="mx-auto text-gold" />
            <h2 className="mt-4 text-2xl font-semibold text-maroon">No orders yet</h2>
            <p className="mt-2 text-sm text-charcoal/70">When you place an order, you can track it here.</p>
            <Button to="/shop" className="mt-6">Start Shopping</Button>
          </div>
        ) : (
          <>
            <ul className="space-y-4">
              {data.orders.map((o) => (
                <li key={o.id}>
                  <Link
                    to={`/orders/${o.id}`}
                    className="block rounded-lg border border-gold/40 bg-white p-4 transition hover:shadow-md"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-maroon">Order {o.orderNumber}</p>
                        <p className="text-xs text-charcoal/60">Placed on {formatDate(o.createdAt)}</p>
                      </div>
                      <OrderStatusBadge status={o.orderStatus} />
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <div className="flex -space-x-3">
                        {o.items.slice(0, 3).map((i) => (
                          <div key={i.productId} className="h-16 w-12 overflow-hidden rounded border-2 border-white bg-cream/40">
                            {i.image && <img src={cardImage(i.image, 120)} alt="" width="120" height="160" loading="lazy" className="h-full w-full object-cover" />}
                          </div>
                        ))}
                      </div>
                      <div className="min-w-0 flex-1 text-sm">
                        <p className="line-clamp-1 text-charcoal/80">
                          {o.items[0].name}
                          {o.items.length > 1 && ` and ${o.items.length - 1} more`}
                        </p>
                        <p className="font-semibold">{formatPrice(o.total)}</p>
                      </div>
                      <span className="text-sm text-maroon underline">View</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>

            {data.pagination.totalPages > 1 && (
              <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
                <Button variant="outline" className="min-h-11 px-5" disabled={page <= 1} onClick={() => goTo(page - 1)}>Previous</Button>
                <span className="text-sm text-charcoal/70">Page {page} of {data.pagination.totalPages}</span>
                <Button variant="outline" className="min-h-11 px-5" disabled={page >= data.pagination.totalPages} onClick={() => goTo(page + 1)}>Next</Button>
              </nav>
            )}
          </>
        )}
      </div>
    </Container>
  );
}