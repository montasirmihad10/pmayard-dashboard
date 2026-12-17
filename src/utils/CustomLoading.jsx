/**
 * Compact, brand-coloured loader. It only fills the box it is placed in,
 * so it can sit inside a card or the content area without covering the
 * sidebar and header.
 */
export default function CustomLoading({ label = "Loading...", className = "" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 py-10 ${className}`}
    >
      <span className="relative inline-flex h-10 w-10">
        <span className="absolute inset-0 rounded-full border-[3px] border-primary/15" />
        <span className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-primary animate-spin" />
      </span>
      {label && <p className="text-sm font-medium text-gray-500">{label}</p>}
    </div>
  );
}
