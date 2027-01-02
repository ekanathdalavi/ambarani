import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle } from "lucide-react";
import { getLaunchChecklist } from "../../services/adminService";

export default function LaunchChecklist() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    getLaunchChecklist().then(setItems).catch(() => {});
  }, []);

  if (!items || items.every((i) => i.done)) return null;
  const done = items.filter((i) => i.done).length;

  return (
    <section className="rounded-lg border border-gold bg-cream/50 p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-semibold text-maroon">Before you launch</h2>
        <span className="text-sm text-charcoal/70">{done} of {items.length} done</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded bg-white">
        <div className="h-full bg-green-600 transition-all" style={{ width: `${(done / items.length) * 100}%` }} />
      </div>
      <ul className="mt-4 space-y-2">
        {items.map((item) => {
          const Icon = item.done ? CheckCircle2 : Circle;
          const row = (
            <span className="flex items-start gap-2 text-sm">
              <Icon size={18} className={`mt-0.5 shrink-0 ${item.done ? "text-green-600" : "text-charcoal/40"}`} />
              <span className={item.done ? "text-charcoal/60 line-through" : "text-charcoal"}>
                {item.label}
                {!item.done && item.detail && <span className="block text-xs text-charcoal/60">{item.detail}</span>}
              </span>
            </span>
          );
          return (
            <li key={item.id}>
              {!item.done && item.to ? <Link to={item.to} className="block rounded py-1 hover:bg-white/60">{row}</Link> : <div className="py-1">{row}</div>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}