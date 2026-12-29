import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div role="status" className="mx-auto max-w-6xl space-y-7">
      <span className="sr-only">Memuat ruang kerja…</span>
      <div
        aria-hidden="true"
        className="bg-secondary space-y-3 rounded-3xl p-5 sm:p-8"
      >
        <Skeleton className="bg-primary/10 h-9 w-44" />
        <Skeleton className="bg-primary/10 h-4 w-full max-w-80" />
        <Skeleton className="bg-primary/10 mt-5 h-6 w-52" />
      </div>
      <div
        aria-hidden="true"
        className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]"
      >
        {[0, 1].map((panel) => (
          <div
            key={panel}
            className="bg-card space-y-3 rounded-2xl border p-5 sm:p-6"
          >
            <Skeleton className="mb-4 h-5 w-36" />
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
