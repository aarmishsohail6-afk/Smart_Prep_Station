export default function ProductCardSkeleton() {
  return (
    <div className="h-full flex flex-col bg-[#1D2244] border border-[rgba(201,198,214,0.14)] rounded-xl overflow-hidden">
      <div className="aspect-square bg-[#101329]" />
      <div className="p-3 md:p-4 space-y-2.5 flex-1">
        <div className="h-3 bg-[#101329] rounded w-2/3" />
        <div className="h-4 bg-[#101329] rounded w-full" />
        <div className="h-4 bg-[#101329] rounded w-1/3 mt-3" />
      </div>
    </div>
  );
}