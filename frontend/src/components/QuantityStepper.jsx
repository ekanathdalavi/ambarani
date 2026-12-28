import { Minus, Plus } from "lucide-react";

export default function QuantityStepper({ value, min = 1, max, onChange, disabled = false, label = "" }) {
  return (
    <div className="flex items-center rounded-full border border-maroon/30 bg-white">
      <button
        type="button"
        aria-label={`Decrease quantity${label}`}
        onClick={() => onChange(value - 1)}
        disabled={disabled || value <= min}
        className="flex h-11 w-11 items-center justify-center text-maroon disabled:opacity-40"
      >
        <Minus size={16} />
      </button>
      <span className="w-8 text-center text-sm" aria-live="polite">{value}</span>
      <button
        type="button"
        aria-label={`Increase quantity${label}`}
        onClick={() => onChange(value + 1)}
        disabled={disabled || value >= max}
        className="flex h-11 w-11 items-center justify-center text-maroon disabled:opacity-40"
      >
        <Plus size={16} />
      </button>
    </div>
  );
}