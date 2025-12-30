type Item = { label: string; value: number };

export default function MiniBarChart({
  items,
  max = 0,
}: {
  items: Item[];
  max?: number;
}) {
  const m = max || Math.max(1, ...items.map((i) => i.value));
  return (
    <div className="space-y-2">
      {items.map((i) => {
        const pct = Math.round((i.value / m) * 100);
        return (
          <div key={i.label} className="flex items-center gap-3">
            <div className="w-20 text-xs text-slate-600">{i.label}</div>
            <div className="flex-1">
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-2 rounded-full bg-slate-900 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
            <div className="w-10 text-right text-xs font-semibold text-slate-900">{i.value}</div>
          </div>
        );
      })}
    </div>
  );
}
