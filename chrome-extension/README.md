# Ekstensi SiLamar untuk Chrome

## Pasang

1. Jalankan SiLamar dengan `pnpm dev`.
2. Buka `chrome://extensions` dan aktifkan **Developer mode**.
3. Pilih **Load unpacked** dan pilih folder `chrome-extension` di repo ini.
4. Buka ekstensi dari toolbar Chrome. Alamat bawaan adalah `http://localhost:3000`. Untuk server lain, ubah alamat melalui **Pengaturan**.

## Simpan dan cek lowongan

- Di halaman lowongan, klik **Simpan lowongan** untuk menyimpan tautan ke profil Chrome ini. Untuk menyimpan deskripsi, blok teksnya lalu klik kanan dan pilih **Simpan teks pilihan ke SiLamar**, atau tempel deskripsi di popup.
- Pilih **Cek status lamaran** untuk membuka Job Tracker. SiLamar mencocokkan tautan dengan riwayat akun yang sedang masuk. Gunakan formulir itu untuk mencatat lamaran setelah kamu mengirimnya.
- Pilih **Cek kecocokan CV** untuk membuka analisis dengan deskripsi yang sudah dipilih atau ditempel. Pilih CV dan jalankan analisis dari SiLamar.

## Isi formulir lamaran

1. Buka formulir perusahaan. Masukkan profil dan, bila diminta, pilih CV PDF hingga 5 MB.
2. Pilih **Tinjau isian** untuk melihat kolom kosong yang dikenali dan nilai yang akan dimasukkan.
3. Klik **Terapkan isian**. Periksa hasilnya di halaman asli, lengkapi sisanya, lalu kirim sendiri.

Isi otomatis bekerja pada kolom HTML standar yang dikenali di halaman utama. Situs yang membatasi otomatisasi, termasuk Indeed, JobStreet, dan LinkedIn, dapat digunakan untuk menyimpan tautan atau teks yang dipilih. Untuk mengisi formulir di situs tersebut, gunakan isian manual atau buka formulir di situs karier perusahaan bila tersedia.

Profil yang disimpan dan daftar lowongan berada di penyimpanan lokal Chrome. PDF dipilih ulang setiap kali diperlukan. Isi kolom dan PDF baru diterapkan ke halaman aktif setelah kamu menekan tombol **Terapkan isian**.
