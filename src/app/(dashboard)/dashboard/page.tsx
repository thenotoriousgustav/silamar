import {
  ArrowUpRight,
  BriefcaseBusiness,
  ClipboardCheck,
  FileText,
  Mail,
  ScanText,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { getDashboardData } from "@/features/dashboard";
import {
  JOB_STATUS_LABELS,
  type JobStatus,
  STATUS_BADGE,
} from "@/features/job-tracker";
import { getSessionUser } from "@/lib/auth/session";
import { formatRelativeTime } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Kelola CV, surat lamaran, dan lamaran kerja kamu",
};

const quickActions = [
  { href: "/resume-analysis", icon: ScanText, label: "Analisis CV" },
  {
    href: "/job-fit-analysis",
    icon: ClipboardCheck,
    label: "Cek kecocokan lowongan",
  },
  {
    href: "/documents/cover-letter",
    icon: Mail,
    label: "Kelola surat lamaran",
  },
  { href: "/mock-resume", icon: FileText, label: "Ulas CV" },
];

const activityLabels: Record<string, string> = {
  resume_analyze: "Analisis CV",
  resume_analyze_jd: "Cek kecocokan lowongan",
  cover_letter: "Draf surat lamaran",
  skill_gap: "Analisis kesenjangan keahlian",
  mock_interview: "Latihan wawancara",
};

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) notFound();

  const data = await getDashboardData();
  if (!data) notFound();

  const firstName = user.name.trim().split(/\s+/)[0];

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <section
        aria-labelledby="dashboard-title"
        className="bg-secondary rounded-3xl p-5 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <h1
              id="dashboard-title"
              className="text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              {firstName ? `Halo, ${firstName}` : "Ruang kerja"}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm sm:text-base">
              Kelola dokumen dan lihat perkembangan lamaranmu.
            </p>
          </div>
          <Button asChild className="h-10 px-4 text-sm">
            <Link href="/documents/resumes">
              <FileText aria-hidden="true" /> Kelola CV
            </Link>
          </Button>
        </div>
        <dl className="mt-6 flex flex-wrap gap-x-9 gap-y-3 border-t pt-4 sm:gap-x-12">
          <div className="flex items-baseline gap-2">
            <dt className="text-muted-foreground text-sm">CV tersimpan</dt>
            <dd className="order-first text-2xl font-semibold tabular-nums">
              {data.resumeCount}
            </dd>
          </div>
          <div className="flex items-baseline gap-2">
            <dt className="text-muted-foreground text-sm">Lamaran tercatat</dt>
            <dd className="order-first text-2xl font-semibold tabular-nums">
              {data.jobCount}
            </dd>
          </div>
        </dl>
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="recent-jobs"
          className="bg-card rounded-2xl border p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="recent-jobs" className="text-lg font-semibold">
              Lamaran terbaru
            </h2>
            {data.recentJobs.length > 0 && (
              <Link
                href="/job-tracker"
                className="text-primary rounded-sm text-sm font-medium underline-offset-4 hover:underline"
              >
                Lihat semua lamaran
              </Link>
            )}
          </div>
          {data.recentJobs.length === 0 ? (
            <div className="bg-muted mt-4 rounded-xl p-4 sm:p-5">
              <p className="text-muted-foreground text-sm">
                Belum ada lamaran yang tercatat.
              </p>
              <Button
                asChild
                variant="outline"
                className="mt-3 h-9 px-3 text-sm"
              >
                <Link href="/job-tracker">
                  <BriefcaseBusiness aria-hidden="true" /> Buka pelacak lamaran
                </Link>
              </Button>
            </div>
          ) : (
            <ul className="mt-2 divide-y">
              {data.recentJobs.map((job) => (
                <li
                  key={job.id}
                  className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-medium break-words">{job.position}</p>
                    <p className="text-muted-foreground text-sm break-words">
                      {job.company} · {formatRelativeTime(job.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[job.status as JobStatus] ?? "bg-muted text-foreground"}`}
                  >
                    {JOB_STATUS_LABELS[job.status as JobStatus] ?? job.status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="quick-actions"
          className="bg-card rounded-2xl border p-5 sm:p-6"
        >
          <h2 id="quick-actions" className="text-lg font-semibold">
            Aksi cepat
          </h2>
          <ul className="mt-2 space-y-1">
            {quickActions.map((action) => (
              <li key={action.href}>
                <Link
                  href={action.href}
                  className="hover:bg-secondary flex min-h-10 items-center gap-2.5 rounded-lg px-2 text-sm font-medium"
                >
                  <action.icon
                    className="text-primary size-4 shrink-0"
                    aria-hidden="true"
                  />
                  {action.label}
                  <ArrowUpRight
                    className="text-muted-foreground ml-auto size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section
        aria-labelledby="recent-activity"
        className="bg-card rounded-2xl border p-5 sm:p-6"
      >
        <h2 id="recent-activity" className="text-lg font-semibold">
          Aktivitas AI terbaru
        </h2>
        {data.recentActivity.length === 0 ? (
          <p className="text-muted-foreground mt-2 text-sm">
            Hasil penggunaan fitur AI akan tercatat di sini.
          </p>
        ) : (
          <ul className="mt-2 divide-y">
            {data.recentActivity.map((log) => (
              <li
                key={log.id}
                className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3 text-sm"
              >
                <span className="font-medium">
                  {activityLabels[log.featureType] ??
                    log.featureType.replace(/_/g, " ")}
                </span>
                <span className="text-muted-foreground">
                  {formatRelativeTime(log.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
