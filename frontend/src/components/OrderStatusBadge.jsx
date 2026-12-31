import { STATUS_LABELS, STATUS_STYLES } from "../utils/orders";

export default function OrderStatusBadge({ status }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${STATUS_STYLES[status] ?? "bg-gray-200"}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}