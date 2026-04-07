export default function BookCardSkeleton() {
  return (
    <div className="bg-white rounded-xl overflow-hidden shadow-[0_1px_4px_rgba(0,0,0,0.07)]">
      <div className="aspect-[2/3] bg-gray-200 animate-skeleton" />
      <div className="p-3 space-y-2">
        <div className="h-3 bg-gray-200 rounded animate-skeleton w-4/5" />
        <div className="h-3 bg-gray-200 rounded animate-skeleton w-3/5" />
        <div className="h-2.5 bg-gray-100 rounded animate-skeleton w-2/5 mt-1" />
      </div>
    </div>
  );
}
