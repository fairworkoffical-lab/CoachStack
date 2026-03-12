interface SkeletonLoaderProps {
  variant?: 'card' | 'table' | 'detail' | 'metric';
  count?: number;
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
      <div className="skeleton h-4 w-3/4 mb-3" />
      <div className="skeleton h-3 w-1/2 mb-2" />
      <div className="skeleton h-3 w-2/3 mb-4" />
      <div className="flex gap-2">
        <div className="skeleton h-6 w-16 rounded-full" />
        <div className="skeleton h-6 w-20 rounded-full" />
      </div>
    </div>
  );
}

function SkeletonTableRow() {
  return (
    <div className="flex items-center gap-4 px-4 py-3 border-b border-[#F1F5F9]">
      <div className="skeleton h-4 w-32" />
      <div className="skeleton h-4 w-24" />
      <div className="skeleton h-4 w-20" />
      <div className="skeleton h-4 w-16" />
      <div className="skeleton h-6 w-16 rounded-full ml-auto" />
    </div>
  );
}

function SkeletonMetric() {
  return (
    <div className="bg-white rounded-xl border border-[#E2E8F0] p-5">
      <div className="skeleton h-3 w-24 mb-3" />
      <div className="skeleton h-8 w-20 mb-2" />
      <div className="skeleton h-3 w-16" />
    </div>
  );
}

function SkeletonDetail() {
  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#E2E8F0] p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="skeleton w-12 h-12 rounded-full" />
          <div>
            <div className="skeleton h-5 w-40 mb-2" />
            <div className="skeleton h-3 w-24" />
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i}>
              <div className="skeleton h-3 w-16 mb-2" />
              <div className="skeleton h-6 w-12" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SkeletonLoader({ variant = 'card', count = 3 }: SkeletonLoaderProps) {
  if (variant === 'metric') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <SkeletonMetric key={i} />)}
      </div>
    );
  }

  if (variant === 'table') {
    return (
      <div className="bg-white rounded-xl border border-[#E2E8F0]">
        <div className="px-4 py-3 border-b border-[#E2E8F0]">
          <div className="skeleton h-4 w-48" />
        </div>
        {Array.from({ length: count }).map((_, i) => <SkeletonTableRow key={i} />)}
      </div>
    );
  }

  if (variant === 'detail') {
    return <SkeletonDetail />;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  );
}
