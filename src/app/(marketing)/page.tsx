import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronDown,
  ClipboardCheck,
  FileText,
  Mail,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Button } from "@/components/ui/button";

import { AtsSimulator } from "./components/ats-simulator";
import styles from "./home.module.css";

const startingPoints = [
  {
    href: "#fitur",
    icon: FileText,
    title: "Buat CV",
    description: "Pilih templat dan unduh CV sebagai PDF.",
  },
  {
    href: "#simulator",
    icon: ClipboardCheck,
    title: "Coba simulasi ATS",
    description: "Lihat contoh kata kunci yang cocok dengan lowongan.",
  },
  {
    href: "#lamaran",
    icon: BriefcaseBusiness,
    title: "Pantau lamaran",
    description: "Catat progres dari kirim CV sampai dapat kabar.",
  },
];

const sampleJobs = [
  {
    position: "UI Designer",
    company: "Studio Reka",
    status: "Wawancara",
    color: "bg-accent text-accent-foreground",
  },
  {
    position: "Product Designer",
    company: "Ruang Karya",
    status: "Dilamar",
    color: "bg-muted text-foreground",
  },
  {
    position: "Visual Designer",
    company: "Titik Temu",
    status: "Penawaran",
    color: "bg-secondary text-secondary-foreground",
  },
];

const questions = [
  {
    question: "Apakah SiLamar gratis?",
    answer:
      "Kamu bisa membuat akun dan menggunakan fitur SiLamar secara gratis tanpa membeli kredit.",
  },
  {
    question: "Apa itu ATS?",
    answer:
      "Applicant Tracking System (ATS) membantu rekruter mengelola lamaran. Sebagian ATS juga membaca isi CV, seperti pengalaman dan keahlian. Templat SiLamar memakai susunan yang sederhana agar CV lebih mudah dibaca.",
  },
  {
    question: "Apa yang bisa kutulis kalau belum pernah bekerja?",
    answer:
      "Mulai dari proyek kuliah, pengalaman organisasi, magang, atau kegiatan sukarela. Jelaskan peranmu dan hasil yang bisa kamu tunjukkan.",
  },
  {
    question: "Dalam format apa CV bisa diunduh?",
    answer: "Kamu bisa mengunduh CV sebagai PDF dari editor.",
  },
];

export default function HomePage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.lead}>
          <div className={styles.heroPhoto}>
            <Image
              src="/images/siapkan-lamaran.webp"
              alt="Seorang pencari kerja meninjau CV cetak di samping laptop."
              fill
              preload
              sizes="(min-width: 1280px) 776px, (min-width: 900px) 64vw, 100vw"
              className="object-cover object-[center_45%]"
            />
          </div>
          <div className={styles.leadCopy}>
            <h1 id="hero-title" className="ts-title">
              Siapkan lamaran kerjamu.
            </h1>
            <p>
              Buat CV, cek kecocokannya dengan lowongan, dan pantau lamaranmu di
              satu tempat.
            </p>
            <Button asChild className="ts-button mt-6 h-12 px-5 text-sm">
              <Link href="/register">
                Mulai gratis <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
        <aside
          className={styles.startingPoints}
          aria-labelledby="starting-title"
        >
          <h2 id="starting-title" className="ts-title">
            Mulai dari mana?
          </h2>
          <ul>
            {startingPoints.map((point) => (
              <li key={point.href}>
                <Link href={point.href}>
                  <span className={styles.pointIcon}>
                    <point.icon aria-hidden="true" />
                  </span>
                  <span>
                    <strong>{point.title}</strong>
                    <span className={styles.pointDescription}>
                      {point.description}
                    </span>
                  </span>
                  <ArrowDown className={styles.pointArrow} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </section>

      <section id="fitur" className={styles.feature} aria-labelledby="cv-title">
        <div className={styles.documentStage}>
          <figure className={styles.document}>
            <figcaption>Contoh CV</figcaption>
            <div className={styles.documentName}>Nadia Putri</div>
            <p>Junior Product Designer · Jakarta</p>
            <div className={styles.documentBlock}>
              <strong>Pengalaman</strong>
              <p className="font-semibold">Magang Desain Produk</p>
              <p>
                Mendesain prototipe pendaftaran dan mengujinya bersama lima
                pengguna.
              </p>
            </div>
            <div className={styles.documentBlock}>
              <strong>Keahlian</strong>
              <p>Figma, prototipe, uji kegunaan</p>
            </div>
          </figure>
        </div>
        <div className={styles.featureCopy}>
          <h2 id="cv-title" className="ts-title">
            Susun CV yang mudah dibaca
          </h2>
          <p>
            Pilih templat, isi pengalaman dan keahlianmu, lalu unduh CV dalam
            format PDF.
          </p>
          <Link href="/documents/resumes" className={styles.textLink}>
            Buka editor CV <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
      </section>

      <section
        id="simulator"
        className={styles.simulator}
        aria-labelledby="simulator-title"
      >
        <div className={styles.sectionIntro}>
          <h2 id="simulator-title" className="ts-title">
            Coba simulasi ATS
          </h2>
          <p>
            Pilih posisi untuk melihat contoh kata kunci yang ditemukan di CV.
            Semua hasil di bawah ini memakai data contoh.
          </p>
        </div>
        <AtsSimulator />
      </section>

      <section
        id="lamaran"
        className={styles.feature}
        aria-labelledby="tracker-title"
      >
        <div className={styles.featureCopy}>
          <h2 id="tracker-title" className="ts-title">
            Pantau setiap lamaran
          </h2>
          <p>
            Simpan posisi dan perusahaan yang kamu lamar. Perbarui statusnya
            saat jadwal wawancara atau penawaran masuk.
          </p>
          <Link href="/job-tracker" className={styles.textLink}>
            Buka pelacak lamaran <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <figure className={styles.tracker}>
          <figcaption>Contoh daftar lamaran</figcaption>
          <ul>
            {sampleJobs.map((job) => (
              <li key={job.company}>
                <span>
                  <strong>{job.position}</strong>
                  <span className="text-muted-foreground block text-sm">
                    {job.company}
                  </span>
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${job.color}`}
                >
                  {job.status}
                </span>
              </li>
            ))}
          </ul>
        </figure>
      </section>

      <section
        id="kecocokan"
        className={styles.match}
        aria-labelledby="match-title"
      >
        <div className={styles.featureCopy}>
          <h2 id="match-title" className="ts-title">
            Cek kecocokan CV
          </h2>
          <p>
            Bandingkan CV dengan deskripsi pekerjaan. Lihat persyaratan yang
            sudah tercermin di CV dan bagian yang perlu kamu perjelas.
          </p>
          <Link href="/job-fit-analysis" className={styles.textLink}>
            Cek kecocokan <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <figure className={styles.matchExample}>
          <figcaption>Contoh perbandingan CV</figcaption>
          <dl>
            <div>
              <dt>Di lowongan</dt>
              <dd>Uji kegunaan prototipe</dd>
            </div>
            <div>
              <dt>Di CV</dt>
              <dd>Menguji prototipe pendaftaran bersama lima pengguna.</dd>
            </div>
          </dl>
        </figure>
      </section>

      <section
        id="surat"
        className={styles.letter}
        aria-labelledby="letter-title"
      >
        <div className={styles.featureCopy}>
          <h2 id="letter-title" className="ts-title">
            Tulis surat lamaran
          </h2>
          <p>
            Mulai dari draf yang menyesuaikan CV dengan posisi tujuan, lalu
            sunting sebelum mengirimnya.
          </p>
          <Link href="/documents/cover-letter" className={styles.textLink}>
            Buka editor surat <ArrowUpRight aria-hidden="true" />
          </Link>
        </div>
        <figure className={styles.letterExample}>
          <figcaption>
            <Mail aria-hidden="true" /> Contoh kalimat pembuka
          </figcaption>
          <blockquote>
            Saat magang, saya merancang prototipe pendaftaran dan mengujinya
            bersama lima pengguna. Saya ingin menerapkan pengalaman itu sebagai
            Product Designer di tim Anda.
          </blockquote>
        </figure>
      </section>

      <section id="faq" className={styles.faq} aria-labelledby="faq-title">
        <h2 id="faq-title" className="ts-title">
          Pertanyaan umum
        </h2>
        <div>
          {questions.map(({ question, answer }) => (
            <details key={question}>
              <summary>
                {question}
                <ChevronDown aria-hidden="true" />
              </summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className={styles.closing} aria-labelledby="closing-title">
        <h2 id="closing-title" className="ts-title">
          Mulai buat CV
        </h2>
        <Button
          asChild
          className="ts-button h-auto min-h-12 max-w-full px-5 py-2 text-sm whitespace-normal"
        >
          <Link href="/register">
            Buat akun gratis <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </section>
    </div>
  );
}
