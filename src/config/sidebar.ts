import {
  Briefcase,
  Crosshair,
  Files,
  FileUser,
  Flame,
  LayoutDashboard,
  type LucideIcon,
  ScanText,
  ScrollText,
} from "lucide-react";

export interface NavItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  isActive?: boolean;
  items?: {
    title: string;
    url: string;
    icon?: LucideIcon;
  }[];
}

export const sidebarData = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      title: "Dokumen",
      url: "#",
      icon: Files,
      isActive: true,
      items: [
        { title: "CV", url: "/documents/resumes", icon: FileUser },
        {
          title: "Surat lamaran",
          url: "/documents/cover-letter",
          icon: ScrollText,
        },
      ],
    },
  ],
  navTrackers: [
    {
      title: "Semua lamaran",
      url: "/job-tracker",
      icon: Briefcase,
    },
  ],
  navSecondary: [
    {
      title: "Kecocokan lowongan",
      url: "/job-fit-analysis",
      icon: Crosshair,
    },
    {
      title: "Analisis CV",
      url: "/resume-analysis",
      icon: ScanText,
    },
    {
      title: "Ulas CV",
      url: "/mock-resume",
      icon: Flame,
    },
  ],
};
