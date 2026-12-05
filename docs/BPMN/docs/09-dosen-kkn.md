# Dokumentasi BPMN: Dosen KKN Mentoring & Assessment Workflow

## 1. Ringkasan Proses
Dosen KKN (Dosen Pembimbing Lapangan dan Dosen Penguji KKN) mengelola pembimbingan kelompok desa, mengunggah dokumentasi kunjungan lapangan, meninjau publikasi blog desa, serta melaksanakan dua model penilaian terpisah: **Penilaian Kelompok Bimbingan** (Laporan Individu langsung di tabel) dan **Penilaian Kelompok Ujian** (Presentasi Desa di Modal Ujian).

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Dashboard & Penempatan:**
  - [`src/pages/KKN/Dosen/Dashboard/DashboardDosenKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/Dosen/Dashboard/DashboardDosenKKN.tsx)
  - [`src/pages/KKN/Dosen/Penempatan/PenempatanKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/Dosen/Penempatan/PenempatanKKN.tsx)
  - [`src/pages/KKN/Dosen/DaftarMahasiswa/DaftarMahasiswaKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/Dosen/DaftarMahasiswa/DaftarMahasiswaKKN.tsx)
- **Bukti Kunjungan & Blog:**
  - [`src/pages/KKN/Dosen/BuktiKunjungan/BuktiKunjunganKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/Dosen/BuktiKunjungan/BuktiKunjunganKKN.tsx)
  - [`src/pages/KKN/Dosen/BlogKelompok/BlogKelompokKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/Dosen/BlogKelompok/BlogKelompokKKN.tsx)
- **Penilaian Terpisah:**
  - **Penilaian Kelompok Bimbingan:** [`src/pages/KKN/Dosen/Penilaian/PenilaianKelompokBimbingan.tsx`](file:///d:/SPLK-FE/src/pages/KKN/Dosen/Penilaian/PenilaianKelompokBimbingan.tsx)
  - **Penilaian Kelompok Ujian:** [`src/pages/KKN/Dosen/Penilaian/PenilaianKelompokUjian.tsx`](file:///d:/SPLK-FE/src/pages/KKN/Dosen/Penilaian/PenilaianKelompokUjian.tsx)
- **SPD KKN:** [`src/pages/KKN/Dosen/SPD/SPDKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/Dosen/SPD/SPDKKN.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-dosen-kkn.bpmn`](../diagrams/bpmn-dosen-kkn.bpmn)
- **Visual Preview (SVG):**

![Dosen KKN Preview](../diagrams/bpmn-dosen-kkn.svg)

---

## 4. Alur Proses Detail
1. **Akses Desa Penempatan & Daftar Mahasiswa:**
   Dosen melihat rincian desa binaan (misal: Desa Bakas, Klungkung) dan profil mahasiswa yang tergabung dalam kelompok.
2. **Unggah Bukti Kunjungan Lapangan:**
   Dosen mengunggah foto dokumentasi kegiatan supervisi monev di kantor desa/posko KKN beserta tanggal dan deskripsi kegiatan.
3. **Monitoring Publikasi Blog Kelompok:**
   Dosen meninjau artikel kegiatan harian yang diunggah mahasiswa pada blog kelompok.
4. **Penilaian Kelompok Bimbingan (Evaluasi Laporan Individu):**
   - Halaman menampilkan tabel mahasiswa dengan pagination (maksimal 10 mahasiswa per halaman).
   - Penilaian dilakukan **langsung pada baris tabel** (tanpa tombol aksi, tanpa halaman baru).
   - Dosen memasukkan nilai 4 aspek:
     * **Aspek 1: Format Laporan (Bobot 15%)**
     * **Aspek 2: Isi Laporan (Bobot 55%)**
     * **Aspek 3: Kerapian (Bobot 15%)**
     * **Aspek 4: Bahasa & Ejaan (Bobot 15%)**
   - Validasi nilai: angka numerik dalam rentang valid 20 s.d. 100.
   - Disimpan ke state dan `sessionStorage` (`dosen-kkn-bimbingan-scores`).
5. **Penilaian Kelompok Ujian (Evaluasi Presentasi Desa):**
   - Halaman menampilkan daftar kelompok desa yang diuji (misal: Desa Sumberkima, Desa Pejarakan).
   - Dosen mengklik tombol *"Nilai Ujian"* untuk membuka modal penilaian mahasiswa desa tersebut.
   - Dosen menilai 4 aspek presentasi:
     * **Aspek 1: Sistematika Presentasi (Bobot 25%)**
     * **Aspek 2: Penguasaan Materi (Bobot 25%)**
     * **Aspek 3: Kebermanfaatan Luaran (Bobot 25%)**
     * **Aspek 4: Tanya Jawab & Respon (Bobot 25%)**
   - Nilai tersimpan ke `sessionStorage` (`dosen-kkn-ujian-scores`).
6. **Administrasi SPD KKN:** Dosen mengajukan dan memantau status persetujuan perjalanan dinas monev desa.
7. **End Event:** Seluruh kewajiban pembimbingan dan pengujian KKN terpenuhi.
