const inputClass =
  "w-full rounded-lg border border-maroon/30 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold";

const Label = ({ id, children }) => (
  <label htmlFor={id} className="mb-1 block text-sm font-medium text-maroon">
    {children}
  </label>
);

const Err = ({ error }) => (error ? <p className="mt-1 text-xs text-red-700">{error}</p> : null);

export function TextAreaField({ label, id, error, ...props }) {
  return (
    <div>
      <Label id={id}>{label}</Label>
      <textarea id={id} rows={5} {...props} className={inputClass} />
      <Err error={error} />
    </div>
  );
}

export function SelectField({ label, id, error, children, ...props }) {
  return (
    <div>
      <Label id={id}>{label}</Label>
      <select id={id} {...props} className={inputClass}>
        {children}
      </select>
      <Err error={error} />
    </div>
  );
}

export function CheckboxField({ label, hint, ...props }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm">
      <input type="checkbox" {...props} className="mt-0.5 h-4 w-4 accent-maroon" />
      <span>
        <span className="font-medium text-maroon">{label}</span>
        {hint && <span className="block text-xs text-charcoal/60">{hint}</span>}
      </span>
    </label>
  );
}