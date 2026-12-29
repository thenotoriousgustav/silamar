"use client";

import type { DragEndEvent, DragStartEvent } from "@dnd-kit/core";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import {
  deleteJobAction,
  getJobsAction,
  updateJobAction,
} from "@/features/job-tracker/actions";
import {
  COLUMN_ORDER_KEY,
  KANBAN_COLUMNS,
  VIEW_PREFERENCE_KEY,
} from "@/features/job-tracker/constants";
import type { JobApplication, JobStatus } from "@/features/job-tracker/types";
import { useDataTable } from "@/hooks/use-data-table";
import {
  consumeJobExtensionDraft,
  type JobExtensionDraft,
} from "@/lib/job-extension-draft";
import { triggerSuccessConfetti } from "@/lib/utils/confetti";

import { JobTrackerTable } from "./data-table/job-tracker-table";
import { getJobTrackerColumns } from "./data-table/job-tracker-table-columns";
import { JobTrackerDialogs } from "./job-tracker-dialogs";
import { JobTrackerHeader } from "./job-tracker-header";
import { JobTrackerStats } from "./job-tracker-stats";
import { JobTrackerKanban } from "./kanban/job-tracker-kanban";

interface JobTrackerClientProps {
  initialJobs: JobApplication[];
  initialView?: "kanban" | "table";
  initialColumnOrder?: string[];
}

export function JobTrackerClient({
  initialJobs,
  initialView = "table",
  initialColumnOrder,
}: JobTrackerClientProps) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [view, setView] = useState<"kanban" | "table">(initialView);

  const handleViewChange = (newView: "kanban" | "table") => {
    setView(newView);
    document.cookie = `${VIEW_PREFERENCE_KEY}=${newView}; path=/; max-age=31536000; SameSite=Lax`;
  };

  const [extensionDraft, setExtensionDraft] =
    useState<JobExtensionDraft | null>(null);
  const [addMode, setAddMode] = useState<"manual" | "import" | null>(null);
  const [selectedJob, setSelectedJob] = useState<JobApplication | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<JobApplication | null>(null);
  const [localJobs, setLocalJobs] = useState<JobApplication[]>(initialJobs);

  useEffect(() => {
    const draft = consumeJobExtensionDraft();
    if (draft) {
      setExtensionDraft(draft);
      setAddMode("manual");
    }
  }, []);

  // Sync drawer with URL jobId
  useEffect(() => {
    const jobId = searchParams.get("jobId");
    if (jobId) {
      const job = localJobs.find((j) => j.id === jobId);
      if (job) {
        setSelectedJob(job);
        setIsDetailOpen(true);
      }
    } else {
      setIsDetailOpen(false);
    }
  }, [searchParams, localJobs]);

  const updateUrl = useCallback(
    (jobId: string | null) => {
      const params = new URLSearchParams(searchParams.toString());
      if (jobId) {
        params.set("jobId", jobId);
      } else {
        params.delete("jobId");
      }
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const currentQueryParams = useMemo(() => {
    const params: Record<string, string | string[]> = {};
    searchParams.forEach((value, key) => {
      if (key === "jobId") return; // Skip jobId for data fetching
      if (["type", "status"].includes(key)) {
        params[key] = value.split(",");
      } else if (key === "appliedDate") {
        const parts = value.includes(".") ? value.split(".") : value.split(",");
        if (parts.length === 2) {
          params.from = parts[0];
          params.to = parts[1];
        } else {
          params.from = value;
          params.to = value;
        }
      } else {
        params[key] = value;
      }
    });
    return params;
  }, [searchParams]);
  const trackerId = searchParams.get("trackerId") ?? undefined;

  const {
    data: jobs,
    isLoading,
    isFetching,
  } = useQuery<JobApplication[]>({
    queryKey: ["jobs", currentQueryParams],
    queryFn: () => getJobsAction(currentQueryParams),
    initialData: undefined,
  });

  useEffect(() => {
    if (jobs) {
      setLocalJobs(jobs);
    }
  }, [jobs]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteJobAction(id),
    onSuccess: () => {
      toast.success("Lamaran berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
      setJobToDelete(null);
      updateUrl(null);
    },
    onError: (error) => {
      console.error(error);
      toast.error("Gagal menghapus lamaran");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      updateJobAction(id, { status }),
    onSuccess: (_, variables) => {
      if (variables.status === "penawaran") {
        triggerSuccessConfetti();
        toast.success("Selamat! Anda mendapatkan penawaran kerja!");
      }
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    },
    onError: (error) => {
      console.error(error);
      toast.error("Gagal memperbarui status");
    },
  });

  const handleOpenDetail = useCallback(
    (job: JobApplication) => {
      updateUrl(job.id);
    },
    [updateUrl],
  );

  // Table Logic
  const columns = useMemo(
    () =>
      getJobTrackerColumns({
        onEdit: handleOpenDetail,
        onDelete: setJobToDelete,
      }),
    [handleOpenDetail],
  );

  const { table } = useDataTable({
    data: localJobs,
    columns,
    pageCount: 1,
    enableAdvancedFilter: false,
    shallow: false,
  });

  // Kanban Logic
  const [columnOrder, setColumnOrder] = useState<string[]>(() => {
    if (initialColumnOrder) return initialColumnOrder;

    if (typeof document !== "undefined") {
      const match = document.cookie.match(
        new RegExp("(^| )" + COLUMN_ORDER_KEY + "=([^;]+)"),
      );
      if (match && match[2]) {
        try {
          return JSON.parse(decodeURIComponent(match[2]));
        } catch (e) {
          console.error("Failed to parse column order cookie", e);
        }
      }
    }
    return KANBAN_COLUMNS.map((c) => c.id);
  });

  const kanbanColumns = useMemo(() => {
    const grouped = columnOrder.reduce(
      (acc, status) => {
        acc[status] = localJobs.filter((job) => job.status === status);
        return acc;
      },
      {} as Record<string, JobApplication[]>,
    );
    return grouped;
  }, [localJobs, columnOrder]);

  const handleColumnsChange = (
    newColumns: Record<string, JobApplication[]>,
  ) => {
    const newOrder = Object.keys(newColumns);
    setColumnOrder(newOrder);

    // Update localJobs to keep it in sync with the kanban state
    const flattened = Object.entries(newColumns).flatMap(([status, items]) =>
      items.map((item) => ({ ...item, status: status as JobStatus })),
    );
    setLocalJobs(flattened);

    const cookieValue = encodeURIComponent(JSON.stringify(newOrder));
    document.cookie = `${COLUMN_ORDER_KEY}=${cookieValue}; path=/; max-age=31536000; SameSite=Lax`;
  };

  const dragStartStatusRef = useRef<string | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const activeId = active.id as string;
    const job = localJobs.find((j) => j.id === activeId);
    if (job) {
      dragStartStatusRef.current = job.status;
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Resolve the status: it could be the column ID or the ID of an item inside the column
    let newStatus = overId;
    if (!KANBAN_COLUMNS.some((c) => c.id === overId)) {
      const overJob = localJobs.find((j) => j.id === overId);
      if (overJob) {
        newStatus = overJob.status;
      }
    }

    const job = localJobs.find((j) => j.id === activeId);
    if (job && dragStartStatusRef.current !== newStatus) {
      updateStatusMutation.mutate({ id: activeId, status: newStatus });
      setLocalJobs((prev) =>
        prev.map((j) =>
          j.id === activeId ? { ...j, status: newStatus as JobStatus } : j,
        ),
      );
    }
    dragStartStatusRef.current = null;
  };

  return (
    <div className="space-y-6">
      <JobTrackerHeader
        view={view}
        onViewChange={handleViewChange}
        onAddClick={() => setAddMode("manual")}
        onImportClick={() => setAddMode("import")}
      />

      <JobTrackerStats jobs={localJobs} />

      {view === "kanban" ? (
        <JobTrackerKanban
          columns={kanbanColumns}
          onColumnsChange={handleColumnsChange}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onItemClick={handleOpenDetail}
          onItemEdit={handleOpenDetail}
          onItemDelete={setJobToDelete}
        />
      ) : (
        <JobTrackerTable
          table={table}
          isLoading={isLoading || isFetching}
          onRowClick={handleOpenDetail}
          onEditJob={handleOpenDetail}
          onDeleteJob={setJobToDelete}
        />
      )}

      <JobTrackerDialogs
        isAddOpen={addMode !== null}
        focusImport={addMode === "import"}
        extensionDraft={extensionDraft}
        setIsAddOpen={(open) => {
          if (!open) setExtensionDraft(null);
          setAddMode(open ? (addMode ?? "manual") : null);
        }}
        selectedJob={selectedJob}
        isDetailOpen={isDetailOpen}
        setIsDetailOpen={(open) => {
          if (!open) updateUrl(null);
          setIsDetailOpen(open);
        }}
        jobToDelete={jobToDelete}
        setJobToDelete={setJobToDelete}
        onAddSuccess={() =>
          queryClient.invalidateQueries({ queryKey: ["jobs"] })
        }
        onDetailSuccess={() => {
          updateUrl(null);
          queryClient.invalidateQueries({ queryKey: ["jobs"] });
        }}
        onConfirmDelete={(id) => deleteMutation.mutate(id)}
        trackerId={trackerId}
      />
    </div>
  );
}
