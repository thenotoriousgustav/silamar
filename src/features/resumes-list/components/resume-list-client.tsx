"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Copy,
  FileText,
  Loader2,
  PencilLine,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
// eslint-disable-next-line import/no-restricted-paths -- Resumes list needs resume creation actions
import {
  createEmptyResumeAction,
  createResumeAction,
} from "@/features/resume-builder/actions";
import {
  deleteResumeAction,
  getResumesAction,
} from "@/features/resumes-list/actions";
import { duplicateResumeAction } from "@/features/resumes-list/actions/duplicate-resume";
import { bulkDeleteResumesAction } from "@/features/resumes-list/actions/bulk-delete-resumes";
// eslint-disable-next-line import/no-restricted-paths -- CV cards share the PDF renderer with the preview drawer
import { ResumePreview } from "@/features/resume-builder/components/resume-preview";
import type { ResumeContent, ResumeTemplateId } from "@/types/resume";
import { EmptyState } from "@/shared/empty-state";
import { LoadingOverlay } from "@/shared/loading-spinner";
import { PageHeader } from "@/shared/page-header";

import { ResumeImportDialog } from "./resume-import-dialog";
import { ResumePreviewDrawer } from "./resume-preview-drawer";
import { TemplateSelectionDialog } from "./template-selection-dialog";

interface Resume {
  id: string;
  title: string;
  updatedAt: Date;
  atsScore: number | null;
  content: any;
  trackers?: { id: string; name: string }[];
  jobUsages?: { id: string; position: string; company: string }[];
}

interface ResumeListClientProps {
  initialResumes: Resume[];
}

export function ResumeListClient({ initialResumes }: ResumeListClientProps) {
  const router = useRouter();
  const [isChoiceOpen, setIsChoiceOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const [isTemplateSelectOpen, setIsTemplateSelectOpen] = useState(false);
  const [resumeToDelete, setResumeToDelete] = useState<string | null>(null);
  const [selectedResumeForPreview, setSelectedResumeForPreview] =
    useState<Resume | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<ResumeTemplateId | null>(null);

  // Search & filter
  const [searchQuery, setSearchQuery] = useState("");

  // Bulk selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const queryClient = useQueryClient();

  const { data: resumesList = initialResumes } = useQuery<Resume[]>({
    queryKey: ["resumes"],
    queryFn: () => getResumesAction(),
    initialData: initialResumes,
    staleTime: 0,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const result = await deleteResumeAction(id);
      if (!result.success) throw new Error(result.error);
      return result.data;
    },
    onSuccess: () => {
      toast.success("Resume berhasil dihapus");
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      setResumeToDelete(null);
    },
    onError: (error) => {
      console.error("Delete error:", error);
      toast.error("Terjadi kesalahan saat menghapus resume");
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: { id: string; content: ResumeContent; title: string }) =>
      createResumeAction(data),
    onSuccess: (result) => {
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Resume berhasil dibuat! 🚀");
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      router.push(`/resume-builder/${result.data.id}`);
    },
    onError: (error) => {
      console.error("Create error:", error);
      toast.error("Gagal membuat resume. Coba lagi.");
    },
  });

  const createEmptyMutation = useMutation({
    mutationFn: (templateId: ResumeTemplateId) =>
      createEmptyResumeAction(templateId),
    onSuccess: (result) => {
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Resume berhasil dibuat! 🚀");
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      router.push(`/resume-builder/${result.data.id}`);
    },
    onError: (error) => {
      console.error("Create error:", error);
      toast.error("Gagal membuat resume. Coba lagi.");
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: (id: string) => duplicateResumeAction(id),
    onSuccess: (result) => {
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Resume berhasil diduplikat");
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
    },
    onError: () => {
      toast.error("Gagal menduplikat resume");
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids: string[]) => bulkDeleteResumesAction(ids),
    onSuccess: (result) => {
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`${result.data.deletedCount} resume berhasil dihapus`);
      queryClient.invalidateQueries({ queryKey: ["resumes"] });
      setSelectedIds(new Set());
    },
    onError: () => {
      toast.error("Gagal menghapus resume");
    },
  });

  const handleImportComplete = (content: ResumeContent) => {
    setIsImportOpen(false);

    // Create resume with imported content and already selected template
    if (selectedTemplate) {
      const newId = crypto.randomUUID();
      createMutation.mutate({
        id: newId,
        content: {
          ...content,
          style: {
            ...content.style,
            fontFamily: content.style?.fontFamily || "Inter",
            fontSize: content.style?.fontSize || "text-[11px]",
            language: content.style?.language || "id",
            lineHeight: content.style?.lineHeight || "relaxed",
            templateId: selectedTemplate,
          },
        },
        title: content.personalInfo.fullName
          ? `${content.personalInfo.fullName} Resume`
          : "Imported Resume",
      });
    }
  };

  const handleTemplateSelect = (templateId: ResumeTemplateId) => {
    setSelectedTemplate(templateId);
    setIsTemplateSelectOpen(false);
    setIsChoiceOpen(true);
  };

  const handleStartFromScratch = () => {
    if (selectedTemplate) {
      createEmptyMutation.mutate(selectedTemplate);
    }
  };

  const handleDelete = () => {
    if (resumeToDelete) {
      deleteMutation.mutate(resumeToDelete);
    }
  };

  // Filter resumes by search query
  const filteredResumes = searchQuery.trim()
    ? resumesList.filter((r) =>
        r.title.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : resumesList;

  const toggleSelection = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkDelete = () => {
    if (selectedIds.size > 0) {
      bulkDeleteMutation.mutate(Array.from(selectedIds));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resume"
        description="Buat dan kelola resume ATS-friendly kamu"
      >
        <div className="flex w-full flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative w-48 max-w-full">
            <Search
              aria-hidden="true"
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
            />
            <Input
              type="search"
              aria-label="Cari resume"
              placeholder="Cari resume..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-background h-9 pr-3 pl-9 text-sm md:text-sm"
            />
          </div>

          {/* Bulk delete button */}
          {selectedIds.size > 0 && (
            <Button
              variant="destructive"
              size="sm"
              className="h-9 gap-2"
              onClick={handleBulkDelete}
              disabled={bulkDeleteMutation.isPending}
            >
              {bulkDeleteMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
              Hapus ({selectedIds.size})
            </Button>
          )}

          <Button
            onClick={() => setIsTemplateSelectOpen(true)}
            className="h-9 gap-2 px-4 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            Buat Resume Baru
          </Button>
        </div>
      </PageHeader>

      {resumesList.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-8 w-8" />}
          title="Belum ada resume"
          description="Buat resume pertama kamu yang ATS-friendly dan siap untuk dikirim ke perusahaan impian."
          action={
            <Button
              onClick={() => setIsTemplateSelectOpen(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center gap-2 px-6 py-3 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              Buat Resume Pertama
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),16rem))] gap-4">
          {filteredResumes.map((resume) => (
            <div key={resume.id} className="group/card relative">
              <div
                className={`bg-card absolute top-3 left-3 z-10 grid size-8 place-items-center rounded-md border shadow-sm transition-opacity group-focus-within/card:opacity-100 group-hover/card:opacity-100 ${selectedIds.has(resume.id) ? "" : "[@media(hover:hover)]:opacity-0"}`}
              >
                <Checkbox
                  aria-label={`Pilih ${resume.title}`}
                  checked={selectedIds.has(resume.id)}
                  onCheckedChange={() => toggleSelection(resume.id)}
                />
              </div>

              <article
                className={`bg-card overflow-hidden rounded-2xl border ${selectedIds.has(resume.id) ? "ring-primary ring-2" : ""}`}
              >
                <div
                  className={`relative overflow-hidden bg-white ${resume.content?.style?.paperSize === "letter" ? "aspect-[17/22]" : "aspect-[210/297]"}`}
                >
                  <div
                    aria-hidden="true"
                    inert
                    className="pointer-events-none absolute inset-0"
                  >
                    <ResumePreview content={resume.content} firstPageOnly />
                  </div>
                  <button
                    type="button"
                    aria-label={`Lihat CV ${resume.title}`}
                    className="absolute inset-0 w-full focus-visible:outline-offset-[-3px]"
                    onClick={() => {
                      setSelectedResumeForPreview(resume);
                      setIsPreviewOpen(true);
                    }}
                  />
                </div>
                <div className="flex items-center gap-1 border-t px-3 py-2">
                  <Link
                    href={`/resume-builder/${resume.id}`}
                    className="min-w-0 flex-1 truncate rounded-sm text-sm font-medium hover:underline"
                  >
                    {resume.title}
                  </Link>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Duplikat CV"
                    onClick={() => duplicateMutation.mutate(resume.id)}
                  >
                    <Copy aria-hidden="true" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Hapus CV"
                    onClick={() => setResumeToDelete(resume.id)}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </article>
            </div>
          ))}

          {/* New resume card */}
          <button
            onClick={() => setIsTemplateSelectOpen(true)}
            className="hover:border-primary/30 hover:bg-muted/50 border-border flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed p-6 text-center transition-all"
          >
            <div className="border-border mb-3 flex h-12 w-12 items-center justify-center border border-dashed">
              <Plus className="text-muted-foreground h-5 w-5" />
            </div>
            <span className="text-muted-foreground text-sm font-medium">
              Buat Resume Baru
            </span>
          </button>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!resumeToDelete}
        onOpenChange={(open) => !open && setResumeToDelete(null)}
      >
        <AlertDialogContent className="bg-background border-border">
          <AlertDialogHeader>
            <div className="bg-destructive/10 mb-2 flex h-12 w-12 items-center justify-center rounded-xl">
              <AlertTriangle className="text-destructive h-6 w-6" />
            </div>
            <AlertDialogTitle className="text-xl font-bold">
              Hapus Resume?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Tindakan ini tidak dapat dibatalkan. Resume kamu akan dihapus
              secara permanen dari server kami.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-muted border-none">
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground font-semibold"
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menghapus...
                </>
              ) : (
                "Ya, Hapus Resume"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Choice Dialog */}
      <Dialog open={isChoiceOpen} onOpenChange={setIsChoiceOpen}>
        <DialogContent className="bg-background border-border sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">
              Lengkapi Data Resume
            </DialogTitle>
            <DialogDescription>
              Pilih cara kamu ingin mengisi konten resume kamu.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
            <button
              onClick={() => {
                setIsChoiceOpen(false);
                handleStartFromScratch();
              }}
              className="bg-muted/50 hover:border-primary/50 group hover:bg-muted border-border flex flex-col items-center gap-4 rounded-xl border p-6 text-center transition-all"
            >
              <div className="bg-primary/10 text-primary flex h-14 w-14 items-center justify-center rounded-xl transition-transform group-hover:scale-110">
                <PencilLine className="h-7 w-7" />
              </div>
              <div>
                <h4 className="text-foreground text-base font-bold">
                  Dari Nol
                </h4>
                <p className="text-muted-foreground mt-1 text-xs">
                  Isi manual langkah demi langkah.
                </p>
              </div>
            </button>

            <button
              onClick={() => {
                setIsChoiceOpen(false);
                setIsImportOpen(true);
              }}
              className="bg-primary/5 border-primary/20 hover:border-primary/50 group hover:bg-primary/10 flex flex-col items-center gap-4 rounded-xl border p-6 text-center transition-all"
            >
              <div className="bg-primary flex h-14 w-14 items-center justify-center rounded-xl text-white shadow-lg transition-transform group-hover:scale-110">
                <Sparkles className="h-7 w-7" />
              </div>
              <div>
                <h4 className="text-foreground text-base font-bold">
                  Impor PDF (AI)
                </h4>
                <p className="text-muted-foreground mt-1 text-xs">
                  Ekstrak data dari CV lama kamu.
                </p>
              </div>
            </button>
          </div>
        </DialogContent>
      </Dialog>

      <ResumeImportDialog
        isOpen={isImportOpen}
        onOpenChange={setIsImportOpen}
        onImportComplete={handleImportComplete}
      />

      <TemplateSelectionDialog
        isOpen={isTemplateSelectOpen}
        onOpenChange={setIsTemplateSelectOpen}
        onSelect={handleTemplateSelect}
        isLoading={createEmptyMutation.isPending || createMutation.isPending}
      />

      <ResumePreviewDrawer
        isOpen={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        resume={selectedResumeForPreview}
      />

      {(createMutation.isPending || createEmptyMutation.isPending) &&
        !isTemplateSelectOpen && (
          <LoadingOverlay label="Sedang menyiapkan resume kamu..." />
        )}
    </div>
  );
}
