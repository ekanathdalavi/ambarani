export default function FormField({ label, id, error, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-maroon">
        {label}
      </label>
      <input
        id={id}
        {...props}
        className="w-full rounded-lg border border-maroon/30 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
      />
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}