export default function Toast({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm">
      {message}
    </div>
  );
}
