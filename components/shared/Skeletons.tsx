export function ProductCardSkeleton() {
  return (
    <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl overflow-hidden animate-pulse">
      <div className="aspect-square bg-[#101329]" />
      <div className="p-3 space-y-2">
        <div className="h-4 bg-[#101329] rounded w-3/4" />
        <div className="h-3 bg-[#101329] rounded w-1/2" />
        <div className="h-5 bg-[#101329] rounded w-1/3" />
      </div>
    </div>
  );
}

export function OrderCardSkeleton() {
  return (
    <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl p-4 animate-pulse flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-[#101329] rounded-xl" />
        <div className="space-y-2">
          <div className="h-4 bg-[#101329] rounded w-32" />
          <div className="h-3 bg-[#101329] rounded w-20" />
        </div>
      </div>
      <div className="h-6 bg-[#101329] rounded w-20" />
    </div>
  );
}

export function ReviewCardSkeleton() {
  return (
    <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5 animate-pulse space-y-3">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-[#101329] rounded-full" />
        <div className="space-y-1.5">
          <div className="h-3 bg-[#101329] rounded w-24" />
          <div className="h-3 bg-[#101329] rounded w-16" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-3 bg-[#101329] rounded w-full" />
        <div className="h-3 bg-[#101329] rounded w-4/5" />
        <div className="h-3 bg-[#101329] rounded w-3/5" />
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-3 bg-[#101329] rounded w-24" />
        <div className="w-9 h-9 bg-[#101329] rounded-xl" />
      </div>
      <div className="h-8 bg-[#101329] rounded w-20" />
    </div>
  );
}

export function TableRowSkeleton({ cols = 5 }: { cols?: number }) {
  return (
    <tr className="border-b border-[rgba(201,198,214,0.14)]">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-5 py-3">
          <div className="h-4 bg-[#101329] rounded animate-pulse" />
        </td>
      ))}
    </tr>
  );
}

export function ChartSkeleton() {
  return (
    <div className="bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-2xl p-5 animate-pulse">
      <div className="h-5 bg-[#101329] rounded w-32 mb-4" />
      <div className="h-64 bg-[#101329] rounded-xl" />
    </div>
  );
}
