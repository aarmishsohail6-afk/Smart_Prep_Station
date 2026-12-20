export default function ProductCardSkeleton() {
  return (
    <div className="h-full flex flex-col bg-[#fbf8f1] border border-[rgba(42,37,33,0.13)] rounded-xl overflow-hidden">
      <div className="aspect-square bg-[#ebe3d6]" />
      <div className="p-3 md:p-4 space-y-2.5 flex-1">
        <div className="h-3 bg-[#ebe3d6] rounded w-2/3" />
        <div className="h-4 bg-[#ebe3d6] rounded w-full" />
        <div className="h-4 bg-[#ebe3d6] rounded w-1/3 mt-3" />
      </div>
    </div>
  );
}