"use client";

import dynamic from "next/dynamic";

import { ChunkErrorBoundary } from "@/components/shared/chunk-error-boundary";
import type { ResumeContent } from "@/types/resume";

const PdfPreview = dynamic(
  () => import("./pdf-preview").then((m) => ({ default: m.PdfPreview })),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full items-center justify-center">
        <div className="bg-muted h-full w-full motion-safe:animate-pulse" />
      </div>
    ),
  },
);

interface ResumePreviewProps {
  content: ResumeContent;
  firstPageOnly?: boolean;
}

export function ResumePreview({ content, firstPageOnly }: ResumePreviewProps) {
  return (
    <div className="h-full w-full">
      <ChunkErrorBoundary>
        <PdfPreview content={content} firstPageOnly={firstPageOnly} />
      </ChunkErrorBoundary>
    </div>
  );
}
