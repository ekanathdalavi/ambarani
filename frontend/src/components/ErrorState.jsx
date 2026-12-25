import Button from "./Button";

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="py-14 text-center">
      <p className="text-2xl text-maroon">We couldn't load this</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-charcoal/70">{message}</p>
      {onRetry && <Button onClick={onRetry} className="mt-6">Try again</Button>}
    </div>
  );
}