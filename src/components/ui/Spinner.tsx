export default function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="h-5 w-5 rounded-full border-2 border-slate-300 border-t-slate-900 animate-spin"
        aria-hidden="true"
      />
      {label ? <div className="text-sm text-slate-600">{label}</div> : null}
    </div>
  );
}
