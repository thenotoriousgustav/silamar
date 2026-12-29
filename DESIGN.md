# Desain SiLamar

SiLamar membantu pencari kerja menyiapkan dokumen dan memantau lamaran. Gunakan Bahasa Indonesia yang langsung dan tempatkan tindakan utama dekat dengan informasi yang dibutuhkan pengguna.

## Warna dan bentuk

- Tema terang menggunakan kanvas krem hangat (`#F7F4EE`) dan aksen biru tinta (`#244662`). Tema gelap menggunakan permukaan biru gelap dan teks biru pucat.
- Gunakan token semantik dari `src/app/globals.css` agar komponen mengikuti kedua tema. Gunakan warna status bersama label yang jelas.
- Gunakan sudut membulat 7–12 px untuk kontrol dan 17–31 px untuk panel. Kelompokkan item yang berkaitan dalam satu permukaan dan gunakan ruang untuk memisahkan bagian.

## Tipografi dan konten

- Halaman publik memakai Bricolage Grotesque untuk judul dan Public Sans untuk teks. Ruang kerja memakai Geist.
- Gunakan judul singkat dengan kapitalisasi kalimat. Warna aksen dan ikon membantu mengarahkan perhatian pada tindakan atau status.
- Tandai dokumen dan hasil simulasi yang memakai data contoh. Gunakan klaim dan angka yang bisa diverifikasi.

## Interaksi

- Pastikan fokus papan ketik terlihat. Saat menu seluler ditutup dengan Escape, kembalikan fokus ke tombol pembuka.
- Susun ulang konten pada layar kecil. Perubahan tampilan yang dianimasikan mengikuti preferensi pengurangan gerakan.
