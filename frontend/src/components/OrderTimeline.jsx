import { Check } from "lucide-react";
import { buildTimeline, formatDateTime } from "../utils/orders";

export default function OrderTimeline({ order }) {
  const steps = buildTimeline(order);
  return (
    <ol className="space-y-0">
      {steps.map((step, i) => (
        <li key={step.status} className="relative flex gap-4 pb-6 last:pb-0">
          {i < steps.length - 1 && (
            <span className={`absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5 ${steps[i + 1].done ? "bg-green-600" : "bg-gold/40"}`} />
          )}
          <span
            className={`z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
              step.done ? "border-green-600 bg-green-600 text-white" : "border-gold/50 bg-white text-transparent"
            } ${step.current ? "ring-4 ring-green-600/20" : ""}`}
          >
            <Check size={14} />
          </span>
          <div className="min-w-0 pt-0.5">
            <p className={`text-sm ${step.done ? "font-semibold text-maroon" : "text-charcoal/50"}`}>{step.label}</p>
            {step.at && step.done && <p className="text-xs text-charcoal/60">{formatDateTime(step.at)}</p>}
            {step.current && step.note && <p className="mt-0.5 text-xs text-charcoal/70">{step.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}