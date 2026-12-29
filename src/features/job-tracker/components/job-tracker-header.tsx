"use client";

import { Kanban as KanbanIcon, Link2, Plus, Table2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { PageHeader } from "@/shared/page-header";

interface JobTrackerHeaderProps {
  view: "kanban" | "table";
  onViewChange: (view: "kanban" | "table") => void;
  onAddClick: () => void;
  onImportClick: () => void;
}

export function JobTrackerHeader({
  view,
  onViewChange,
  onAddClick,
  onImportClick,
}: JobTrackerHeaderProps) {
  return (
    <PageHeader
      title="Lamaran kerja"
      description="Catat lowongan dan perbarui status lamaranmu."
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="border-border bg-card flex rounded-xl border p-0.5">
          <button
            type="button"
            aria-pressed={view === "table"}
            onClick={() => onViewChange("table")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              view === "table"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Table2 className="h-3.5 w-3.5" />
            Tabel
          </button>
          <button
            type="button"
            aria-pressed={view === "kanban"}
            onClick={() => onViewChange("kanban")}
            className={cn(
              "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              view === "kanban"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <KanbanIcon className="h-3.5 w-3.5" />
            Kanban
          </button>
        </div>
        <Button
          onClick={onImportClick}
          variant="outline"
          className="h-10 px-3 text-sm font-semibold"
        >
          <Link2 className="h-4 w-4" />
          Impor lowongan
        </Button>
        <Button
          onClick={onAddClick}
          className="h-10 px-3 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          Tambah lamaran
        </Button>
      </div>
    </PageHeader>
  );
}
