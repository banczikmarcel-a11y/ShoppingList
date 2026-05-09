import { Skeleton } from "@/components/ui/skeleton";

export function AppSkeleton() {
  return (
    <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 pb-28 pt-4 sm:px-6 sm:pb-10 lg:px-8">
      <div className="mb-6 rounded-[28px] border border-white/40 bg-background/80 px-4 py-3 shadow-sm sm:mb-8 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-2">
            <Skeleton className="h-3 w-28 rounded-full" />
            <Skeleton className="h-6 w-40 rounded-full" />
          </div>
          <Skeleton className="h-10 w-10 rounded-full md:hidden" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
        <Skeleton className="h-72 rounded-[28px]" />
        <Skeleton className="h-72 rounded-[28px]" />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Skeleton className="h-28 rounded-[24px]" />
        <Skeleton className="h-28 rounded-[24px]" />
        <Skeleton className="h-28 rounded-[24px]" />
      </div>

      <div className="mt-6 grid gap-3 lg:grid-cols-2">
        <Skeleton className="h-44 rounded-[24px]" />
        <Skeleton className="h-44 rounded-[24px]" />
        <Skeleton className="h-44 rounded-[24px]" />
        <Skeleton className="h-44 rounded-[24px]" />
      </div>
    </div>
  );
}
