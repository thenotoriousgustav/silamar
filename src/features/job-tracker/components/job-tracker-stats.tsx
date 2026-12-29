import { JOB_STATUS_LABELS } from "@/features/job-tracker/constants";
import type { JobApplication } from "@/features/job-tracker/types";

interface JobTrackerStatsProps {
  jobs: JobApplication[];
}

export function JobTrackerStats({ jobs }: JobTrackerStatsProps) {
  const total = jobs.length;
  const interviewing = jobs.filter((job) => job.status === "interview").length;
  const accepted = jobs.filter((job) => job.status === "penawaran").length;
  const rejected = jobs.filter((job) => job.status === "ditolak").length;
  const offerRate = total > 0 ? Math.round((accepted / total) * 100) : 0;

  const stats = [
    { label: "Total lamaran", value: total },
    { label: JOB_STATUS_LABELS.interview, value: interviewing },
    { label: JOB_STATUS_LABELS.penawaran, value: accepted },
    { label: JOB_STATUS_LABELS.ditolak, value: rejected },
    { label: "Persentase penawaran", value: `${offerRate}%` },
  ];

  return (
    <dl
      aria-label="Ringkasan lamaran yang tampil"
      className="bg-secondary grid grid-cols-2 gap-4 rounded-2xl p-4 sm:grid-cols-5 sm:px-5"
    >
      {stats.map((stat) => (
        <div key={stat.label} className="flex min-w-0 flex-col">
          <dt className="text-muted-foreground text-sm">{stat.label}</dt>
          <dd className="order-first text-2xl font-semibold tabular-nums">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
