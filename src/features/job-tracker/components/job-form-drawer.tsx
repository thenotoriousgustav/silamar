"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import {
  ExternalLink,
  FileText,
  Info,
  Link2,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { FormDatePicker } from "@/components/shared/form-date-picker";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  createJobAction,
  getUserCoverLettersAction,
  getUserResumesAction,
  importJobLinkAction,
  updateJobAction,
} from "@/features/job-tracker/actions";
import {
  JOB_STATUS_LABELS,
  JOB_TYPE_LABELS,
} from "@/features/job-tracker/constants";
import {
  type JobApplication,
  type JobStatus,
} from "@/features/job-tracker/types";
import type { JobExtensionDraft } from "@/lib/job-extension-draft";
import { cn } from "@/lib/utils";
import { triggerSuccessConfetti } from "@/lib/utils/confetti";

import { getJobLinkStatus } from "../actions/get-job-link-status";
import {
  type JobApplicationFormValues,
  jobApplicationSchema,
} from "../schemas";

import { CoverLetterSelectorDialog } from "./cover-letter-selector-dialog";
import { JobAiAssistant } from "./job-ai-assistant";
import { ResumeSelectorDialog } from "./resume-selector-dialog";

interface JobFormDrawerProps {
  job: JobApplication | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  onDelete?: (job: JobApplication) => void;
  trackerId?: string | null;
  focusImport?: boolean;
  extensionDraft?: JobExtensionDraft | null;
}

export function JobFormDrawer({
  job,
  open,
  onOpenChange,
  onSuccess,
  onDelete,
  trackerId,
  focusImport = false,
  extensionDraft,
}: JobFormDrawerProps) {
  const [isResumeSelectorOpen, setIsResumeSelectorOpen] = useState(false);
  const [isCoverLetterSelectorOpen, setIsCoverLetterSelectorOpen] =
    useState(false);
  const [activeTab, setActiveTab] = useState("detail");
  const [importUrl, setImportUrl] = useState("");
  const [importMessage, setImportMessage] = useState("");
  const importInput = useRef<HTMLInputElement>(null);
  const importedLogo = useRef<string | undefined>(undefined);
  const isEdit = !!job;

  const importMutation = useMutation({
    mutationFn: importJobLinkAction,
    onSuccess: (result) => {
      if (!result.success) {
        setImportMessage(result.error);
        return;
      }

      const { jobUrl, fields, message } = result.data;
      const options = { shouldDirty: true, shouldValidate: true };
      form.setValue("jobUrl", jobUrl, options);
      if (fields?.position)
        form.setValue(
          "position",
          fields.position.trim().slice(0, 200),
          options,
        );
      if (fields?.company)
        form.setValue("company", fields.company.trim().slice(0, 200), options);
      if (fields?.location)
        form.setValue(
          "location",
          fields.location.trim().slice(0, 200),
          options,
        );
      if (fields?.salary)
        form.setValue("salary", fields.salary.trim().slice(0, 100), options);
      if (fields?.description)
        form.setValue(
          "description",
          fields.description.slice(0, 5000),
          options,
        );
      if (fields?.type) form.setValue("type", fields.type, options);
      importedLogo.current = fields?.logoUrl?.startsWith("https://")
        ? fields.logoUrl
        : undefined;
      setImportMessage(
        message ??
          "Data lowongan diisi. Periksa dan lengkapi sebelum menyimpan.",
      );
    },
    onError: () =>
      setImportMessage(
        "Impor gagal. Coba lagi atau isi formulir secara manual.",
      ),
  });

  const mutation = useMutation({
    mutationFn: async (values: JobApplicationFormValues) => {
      const payload = {
        ...values,
        appliedDate: values.appliedDate
          ? values.appliedDate.toISOString()
          : undefined,
        interviewDate: values.interviewDate
          ? values.interviewDate.toISOString()
          : undefined,
      };
      const result =
        isEdit && job
          ? await updateJobAction(job.id, payload)
          : await createJobAction({
              ...payload,
              trackerId: values.trackerId || trackerId,
              logoUrl: importedLogo.current,
            });
      if (!result.success) throw new Error(result.error);
      return result.data;
    },
    onSuccess: (_, variables) => {
      toast.success(isEdit ? "Lamaran diperbarui" : "Lamaran ditambahkan");

      if (variables.status === "penawaran") {
        triggerSuccessConfetti();
      }

      if (!isEdit) {
        form.reset();
        setImportUrl("");
        setImportMessage("");
        importedLogo.current = undefined;
        onOpenChange(false);
      }
      onSuccess?.();
    },
    onError: (error) => {
      console.error(error);
      toast.error(error.message || "Terjadi kesalahan saat menyimpan data");
    },
  });

  const form = useForm<JobApplicationFormValues>({
    resolver: zodResolver(jobApplicationSchema),
    defaultValues: {
      company: "",
      position: "",
      location: "",
      status: "dilamar",
      type: "full-time",
      jobUrl: "",
      salary: "",
      appliedDate: new Date(),
      interviewDate: undefined,
      description: "",
      trackerId: trackerId || null,
    },
  });

  const { data: userResumes = [] } = useQuery({
    queryKey: ["user-resumes"],
    queryFn: () => getUserResumesAction(),
    enabled: open,
  });

  const { data: userCoverLetters = [] } = useQuery({
    queryKey: ["user-cover-letters"],
    queryFn: () => getUserCoverLettersAction(),
    enabled: open,
  });

  const extensionStatus = useQuery({
    queryKey: ["job-link-status", extensionDraft?.jobUrl],
    queryFn: () => getJobLinkStatus(extensionDraft?.jobUrl ?? ""),
    enabled: open && !!extensionDraft,
  });

  useEffect(() => {
    if (job) {
      form.reset({
        company: job.company,
        position: job.position,
        location: job.location || "",
        status: job.status,
        type: job.type,
        jobUrl: job.jobUrl || "",
        salary: job.salary || "",
        resumeId: job.resumeId || null,
        coverLetterId: job.coverLetterId || null,
        appliedDate: job.appliedDate ? new Date(job.appliedDate) : new Date(),
        interviewDate: job.interviewDate
          ? new Date(job.interviewDate)
          : undefined,
        description: job.description || "",
      });
    } else {
      form.reset({
        company: "",
        position: extensionDraft?.title ?? "",
        location: "",
        status: "dilamar",
        type: "full-time",
        jobUrl: extensionDraft?.jobUrl ?? "",
        salary: "",
        resumeId: null,
        coverLetterId: null,
        appliedDate: new Date(),
        interviewDate: undefined,
        description: extensionDraft?.description ?? "",
      });
    }
    // Reset to detail tab when opening
    if (open) {
      setActiveTab("detail");
      setImportUrl(extensionDraft?.jobUrl ?? "");
      setImportMessage("");
      importedLogo.current = undefined;
    }
  }, [extensionDraft, job, form, open]);

  const onSubmit = (values: JobApplicationFormValues) => {
    mutation.mutate(values);
  };

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(newOpen) => {
          // Prevent drawer from closing if a selector dialog is open
          if (
            !newOpen &&
            (isResumeSelectorOpen ||
              isCoverLetterSelectorOpen ||
              importMutation.isPending)
          )
            return;
          onOpenChange(newOpen);
        }}
        direction="right"
      >
        <DrawerContent
          className="flex h-full w-full flex-col data-[vaul-drawer-direction=right]:sm:max-w-2xl"
          onOpenAutoFocus={(event) => {
            if (focusImport && importInput.current) {
              event.preventDefault();
              importInput.current.focus();
            }
          }}
        >
          <DrawerHeader className="shrink-0 border-b pb-4">
            <div className="flex items-center justify-between">
              <div>
                <DrawerTitle className="text-xl font-bold">
                  {isEdit ? "Detail Lamaran" : "Tambah Lamaran"}
                </DrawerTitle>
                <DrawerDescription className="sr-only">
                  {isEdit
                    ? "Edit data lamaran."
                    : "Formulir lamaran kerja baru."}
                </DrawerDescription>
              </div>
              {isEdit && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => job && onDelete?.(job)}
                  className="text-destructive hover:bg-destructive/10 h-8 w-8"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
          </DrawerHeader>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="flex flex-1 flex-col overflow-hidden"
          >
            {isEdit && (
              <div className="px-5 pt-4">
                <TabsList
                  variant="line"
                  className="h-10 w-full justify-start border-b"
                >
                  <TabsTrigger
                    value="detail"
                    className="flex items-center gap-2 px-4"
                  >
                    <FileText className="h-3.5 w-3.5" /> Detail
                  </TabsTrigger>
                  <TabsTrigger
                    value="ai"
                    className="flex items-center gap-2 px-4"
                  >
                    <Sparkles className="h-3.5 w-3.5" /> AI Asisten
                  </TabsTrigger>
                </TabsList>
              </div>
            )}

            <TabsContent
              value="detail"
              className="m-0 flex flex-1 flex-col overflow-hidden"
            >
              <form
                id="job-form"
                onSubmit={form.handleSubmit(onSubmit)}
                className="custom-scrollbar flex-1 overflow-y-auto px-5 py-6"
              >
                {isEdit && job && (
                  <div className="bg-muted/30 border-border/50 mb-6 flex items-center justify-between rounded-xl border p-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-lg">
                        <Info className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-medium">
                          Status Saat Ini
                        </p>
                        <p className="text-sm font-semibold capitalize">
                          {JOB_STATUS_LABELS[job.status as JobStatus]}
                        </p>
                      </div>
                    </div>
                    <div className="text-muted-foreground text-xs">
                      Update: {format(new Date(job.updatedAt), "d MMM yyyy")}
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {extensionDraft && (
                    <p
                      role="status"
                      className="bg-secondary rounded-lg px-3 py-2 text-sm"
                    >
                      {extensionStatus.isPending
                        ? "Memeriksa riwayat lamaran…"
                        : extensionStatus.data?.state === "tracked"
                          ? `Lowongan ini sudah dicatat. Status: ${JOB_STATUS_LABELS[extensionStatus.data.status]}.`
                          : extensionStatus.data?.state === "new"
                            ? "Lowongan ini belum tercatat di Job Tracker kamu."
                            : extensionStatus.data?.state === "login"
                              ? "Masuk ke SiLamar untuk melihat riwayat dan mencatat lamaran."
                              : "Riwayat lamaran belum bisa diperiksa."}
                    </p>
                  )}
                  {/* Import a link when adding a job. */}
                  {!isEdit && (
                    <div className="bg-secondary space-y-2 rounded-xl p-4">
                      <Label htmlFor="job-import-url">
                        Impor tautan lowongan
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="job-import-url"
                          ref={importInput}
                          type="url"
                          value={importUrl}
                          disabled={importMutation.isPending}
                          onChange={(e) => setImportUrl(e.target.value)}
                          placeholder="https://…"
                          className="bg-background text-sm"
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              if (importUrl.trim() && !importMutation.isPending)
                                importMutation.mutate(importUrl.trim());
                            }
                          }}
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="shrink-0 gap-2 px-4"
                          disabled={
                            !importUrl.trim() || importMutation.isPending
                          }
                          onClick={() =>
                            importMutation.mutate(importUrl.trim())
                          }
                        >
                          {importMutation.isPending ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {importMutation.isPending ? "Mengimpor…" : "Impor"}
                        </Button>
                      </div>
                      <p
                        className="text-muted-foreground text-xs"
                        role="status"
                      >
                        {importMessage ||
                          "Isi otomatis untuk LinkedIn, Greenhouse, dan Lever. Tautan Indeed dan JobStreet bisa ditambahkan, lalu isi detailnya di sini."}
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="job-company">Nama Perusahaan</Label>
                    <Input
                      id="job-company"
                      {...form.register("company")}
                      className="bg-background"
                      placeholder="Google, Tokopedia, dll..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="job-position">Posisi Pekerjaan</Label>
                    <Input
                      id="job-position"
                      {...form.register("position")}
                      className="bg-background"
                      placeholder="Frontend Developer, dll..."
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="job-location">Lokasi</Label>
                      <Input
                        id="job-location"
                        {...form.register("location")}
                        className="bg-background"
                        placeholder="Jakarta, Remote..."
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="job-type">Tipe kerja</Label>
                      <Controller
                        control={form.control}
                        name="type"
                        render={({ field, fieldState }) => (
                          <Select
                            name={field.name}
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger
                              id="job-type"
                              ref={field.ref}
                              onBlur={field.onBlur}
                              aria-invalid={fieldState.invalid}
                              className="bg-background w-full text-sm"
                              data-vaul-no-drag
                            >
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent
                              position="popper"
                              className="z-100"
                              data-vaul-no-drag
                            >
                              {Object.entries(JOB_TYPE_LABELS).map(
                                ([value, label]) => (
                                  <SelectItem key={value} value={value}>
                                    {label}
                                  </SelectItem>
                                ),
                              )}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="job-status">Status lamaran</Label>
                    <Controller
                      control={form.control}
                      name="status"
                      render={({ field, fieldState }) => (
                        <Select
                          name={field.name}
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger
                            id="job-status"
                            ref={field.ref}
                            onBlur={field.onBlur}
                            aria-invalid={fieldState.invalid}
                            className="bg-background w-full text-sm"
                            data-vaul-no-drag
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent
                            position="popper"
                            className="z-100"
                            data-vaul-no-drag
                          >
                            {Object.entries(JOB_STATUS_LABELS).map(
                              ([value, label]) => (
                                <SelectItem key={value} value={value}>
                                  {label}
                                </SelectItem>
                              ),
                            )}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="job-salary">Estimasi Gaji</Label>
                      <Input
                        id="job-salary"
                        {...form.register("salary")}
                        className="bg-background"
                        placeholder="10jt - 15jt"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="job-jobUrl">Link Lowongan</Label>
                      <div className="flex gap-2">
                        <Input
                          id="job-jobUrl"
                          {...form.register("jobUrl")}
                          className="bg-background"
                          placeholder="https://..."
                        />
                        {isEdit && job?.jobUrl && (
                          <a
                            href={job.jobUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(
                              buttonVariants({
                                variant: "outline",
                                size: "icon",
                              }),
                              "shrink-0",
                            )}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>CV (opsional)</Label>
                    <Controller
                      control={form.control}
                      name="resumeId"
                      render={({ field }) => {
                        const selectedResume = userResumes.find(
                          (r) => r.id === field.value,
                        );
                        return (
                          <>
                            <button
                              type="button"
                              onClick={() => setIsResumeSelectorOpen(true)}
                              className={cn(
                                "bg-background hover:border-primary/50 flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors",
                                !field.value &&
                                  "text-muted-foreground border-dashed",
                              )}
                            >
                              <div className="flex items-center gap-3 overflow-hidden">
                                <div
                                  className={cn(
                                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                                    field.value
                                      ? "bg-primary/10 text-primary"
                                      : "bg-muted text-muted-foreground",
                                  )}
                                >
                                  <FileText className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-bold">
                                    {selectedResume?.title || "Pilih CV"}
                                  </p>
                                  {selectedResume?.atsScore && (
                                    <p className="text-primary flex items-center gap-1 text-xs font-medium">
                                      {selectedResume.atsScore}% skor ATS
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="text-muted-foreground border-muted-foreground/30 hover:bg-muted shrink-0 rounded-md border px-2 py-1 text-xs font-medium transition-colors">
                                {field.value ? "Ganti" : "Pilih"}
                              </div>
                            </button>
                          </>
                        );
                      }}
                    />
                    {userResumes.length === 0 && (
                      <p className="text-muted-foreground text-xs">
                        Belum ada CV.{" "}
                        <a
                          href="/documents/resumes"
                          className="text-primary font-bold hover:underline"
                        >
                          Buat dokumen
                        </a>
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Surat lamaran (opsional)</Label>
                    <Controller
                      control={form.control}
                      name="coverLetterId"
                      render={({ field }) => {
                        const selectedCoverLetter = userCoverLetters.find(
                          (c) => c.id === field.value,
                        );
                        return (
                          <button
                            type="button"
                            onClick={() => setIsCoverLetterSelectorOpen(true)}
                            className={cn(
                              "bg-background hover:border-primary/50 flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors",
                              !field.value &&
                                "text-muted-foreground border-dashed",
                            )}
                          >
                            <div className="flex items-center gap-3 overflow-hidden">
                              <div
                                className={cn(
                                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg",
                                  field.value
                                    ? "bg-primary/10 text-primary"
                                    : "bg-muted text-muted-foreground",
                                )}
                              >
                                <FileText className="h-5 w-5" />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold">
                                  {selectedCoverLetter?.title ||
                                    "Pilih surat lamaran"}
                                </p>
                                {selectedCoverLetter?.company && (
                                  <p className="text-muted-foreground truncate text-xs font-medium">
                                    {selectedCoverLetter.company}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="text-muted-foreground border-muted-foreground/30 hover:bg-muted shrink-0 rounded-md border px-2 py-1 text-xs font-medium transition-colors">
                              {field.value ? "Ganti" : "Pilih"}
                            </div>
                          </button>
                        );
                      }}
                    />
                    {userCoverLetters.length === 0 && (
                      <p className="text-muted-foreground text-xs">
                        Belum ada surat lamaran.{" "}
                        <a
                          href="/documents/cover-letter"
                          className="text-primary font-bold hover:underline"
                        >
                          Buat dokumen
                        </a>
                      </p>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Tanggal Lamar</Label>
                      <Controller
                        control={form.control}
                        name="appliedDate"
                        render={({ field }) => (
                          <FormDatePicker
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Pilih tanggal"
                          />
                        )}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Jadwal Interview</Label>
                      <Controller
                        control={form.control}
                        name="interviewDate"
                        render={({ field }) => (
                          <FormDatePicker
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="Pilih tanggal"
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="job-description">Deskripsi Pekerjaan</Label>
                    <Textarea
                      id="job-description"
                      {...form.register("description")}
                      placeholder="Tempel deskripsi lowongan"
                      className="bg-background min-h-32"
                    />
                  </div>
                </div>
              </form>
            </TabsContent>

            {isEdit && job && (
              <TabsContent
                value="ai"
                className="custom-scrollbar m-0 flex-1 overflow-y-auto"
              >
                <JobAiAssistant
                  job={job}
                  selectedResume={userResumes.find(
                    (r) => r.id === form.watch("resumeId"),
                  )}
                />
              </TabsContent>
            )}
          </Tabs>

          {activeTab === "detail" && (
            <div className="shrink-0 bg-transparent p-5 pb-8">
              <Button
                type="submit"
                form="job-form"
                className="h-11 w-full text-sm font-bold"
                disabled={mutation.isPending || importMutation.isPending}
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Menyimpan...
                  </>
                ) : isEdit ? (
                  "Simpan perubahan"
                ) : (
                  "Tambah lamaran"
                )}
              </Button>
            </div>
          )}
        </DrawerContent>
      </Drawer>

      {isResumeSelectorOpen && (
        <ResumeSelectorDialog
          resumes={userResumes}
          open={isResumeSelectorOpen}
          onOpenChange={setIsResumeSelectorOpen}
          selectedId={form.watch("resumeId")}
          onSelect={(id) => form.setValue("resumeId", id)}
        />
      )}

      {isCoverLetterSelectorOpen && (
        <CoverLetterSelectorDialog
          coverLetters={userCoverLetters}
          open={isCoverLetterSelectorOpen}
          onOpenChange={setIsCoverLetterSelectorOpen}
          selectedId={form.watch("coverLetterId")}
          onSelect={(id) => form.setValue("coverLetterId", id)}
        />
      )}
    </>
  );
}
