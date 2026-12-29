"use client";

import { Check, CircleDashed } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";

interface RoleSimulation {
  id: string;
  title: string;
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  sampleBullet: string;
  aiSuggestion: string;
}

const SIMULATION_ROLES: RoleSimulation[] = [
  {
    id: "frontend",
    title: "Frontend Engineer",
    score: 91,
    matchedKeywords: [
      "React.js",
      "Next.js 15+",
      "TypeScript",
      "Tailwind CSS",
      "REST API",
      "State Management",
    ],
    missingKeywords: ["Unit Testing (Vitest/Jest)", "CI/CD Pipeline"],
    sampleBullet:
      "Mengembangkan fitur dashboard analitik interaktif dengan Next.js & React Query, memangkas waktu muat halaman sebesar 38%.",
    aiSuggestion:
      "Kalau pernah menulis pengujian otomatis, sebutkan fitur yang kamu uji dan alat yang kamu pakai.",
  },
  {
    id: "product-design",
    title: "Product Designer",
    score: 88,
    matchedKeywords: [
      "Figma Prototyping",
      "Design System",
      "Usability Testing",
      "Wireframing",
      "Information Architecture",
    ],
    missingKeywords: ["Micro-interactions (Motion)", "Design Tokens"],
    sampleBullet:
      "Merancang ulang alur registrasi pengguna (onboarding flow) yang meningkatkan konversi pengguna baru sebesar 24% dalam 30 hari.",
    aiSuggestion:
      "Kalau memakai token desain, jelaskan bagaimana kamu menerapkannya pada komponen.",
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    score: 86,
    matchedKeywords: [
      "SQL (PostgreSQL)",
      "Python (Pandas)",
      "Tableau Dashboard",
      "Data Cleaning",
      "Cohort Analysis",
    ],
    missingKeywords: ["A/B Testing Framework", "BigQuery"],
    sampleBullet:
      "Menganalisis 500k+ baris data transaksi harian menggunakan SQL untuk mengidentifikasi anomali churn rate pelanggan.",
    aiSuggestion:
      "Kalau pernah menjalankan A/B test, jelaskan hipotesis, metrik, dan keputusan yang diambil dari hasilnya.",
  },
  {
    id: "product-manager",
    title: "Associate Product Manager",
    score: 89,
    matchedKeywords: [
      "Product Requirements (PRD)",
      "Agile/Scrum",
      "User Journey Mapping",
      "KPI Tracking",
      "Cross-Functional Leadership",
    ],
    missingKeywords: ["Go-to-Market Strategy", "Financial Modeling"],
    sampleBullet:
      "Memimpin sprint 2-mingguan bersama 6 engineer untuk merilis integrasi gateway pembayaran tepat waktu sesuai target Q3.",
    aiSuggestion:
      "Kalau ikut menyiapkan peluncuran fitur, jelaskan tanggung jawabmu dan bagaimana tim mengukur hasilnya.",
  },
];

export function AtsSimulator() {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = SIMULATION_ROLES[activeIndex];

  return (
    <div className="bg-card rounded-4xl border p-4 sm:p-7">
      <fieldset className="min-w-0">
        <legend className="mb-3 text-sm font-semibold">
          Pilih contoh posisi
        </legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(7rem,100%),1fr))] gap-2 lg:grid-cols-4">
          {SIMULATION_ROLES.map((role, index) => (
            <Button
              key={role.id}
              type="button"
              variant={activeIndex === index ? "default" : "outline"}
              aria-pressed={activeIndex === index}
              onClick={() => setActiveIndex(index)}
              className="h-auto min-h-11 min-w-0 justify-start rounded-xl px-3 py-2 text-left text-sm whitespace-normal"
            >
              {role.title}
            </Button>
          ))}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-x-8 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div className="bg-secondary rounded-2xl p-5 sm:p-6">
          <p className="text-sm font-semibold">Skor contoh</p>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="ts-title text-5xl tabular-nums">
              {current.score}
            </span>
            <span className="text-muted-foreground">/ 100</span>
          </div>
          <div
            className="bg-primary/15 mt-4 h-2 overflow-hidden rounded-full"
            aria-hidden="true"
          >
            <div
              className="bg-primary h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300"
              style={{ width: `${current.score}%` }}
            />
          </div>
          <p className="mt-5 text-sm font-semibold">Contoh isi CV</p>
          <p className="text-muted-foreground mt-1 text-sm">
            {current.sampleBullet}
          </p>
        </div>

        <div className="space-y-4 px-1 py-1 sm:py-3">
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <Check className="text-primary size-4" aria-hidden="true" />
              Kata kunci ditemukan
            </h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {current.matchedKeywords.map((keyword) => (
                <li
                  key={keyword}
                  className="bg-secondary text-secondary-foreground rounded-full px-3 py-1 text-sm"
                >
                  {keyword}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <CircleDashed
                className="text-accent-foreground size-4"
                aria-hidden="true"
              />
              Kata kunci belum ditemukan
            </h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {current.missingKeywords.map((keyword) => (
                <li
                  key={keyword}
                  className="bg-accent text-accent-foreground rounded-full px-3 py-1 text-sm"
                >
                  {keyword}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold">Saran untuk CV</h3>
            <p className="text-muted-foreground mt-1 text-sm">
              {current.aiSuggestion}
            </p>
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {current.title}. Skor contoh {current.score} dari 100. Ditemukan{" "}
        {current.matchedKeywords.length} kata kunci.
      </p>

      <div className="mt-5">
        <Button
          asChild
          variant="outline"
          className="h-auto min-h-10 max-w-full px-4 py-2 text-center text-sm whitespace-normal"
        >
          <Link href="/resume-analysis">Analisis CV saya</Link>
        </Button>
      </div>
    </div>
  );
}
