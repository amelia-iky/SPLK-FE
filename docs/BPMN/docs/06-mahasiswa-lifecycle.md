# Dokumentasi BPMN: Mahasiswa Lifecycle Across MBKM Programs

## 1. Ringkasan Proses
Siklus hidup mahasiswa dimulai dari pemilihan dan pendaftaran salah satu program MBKM/SPLK melalui gerbang verifikasi prasyarat, penempatan mitra/sekolah/desa, pelaksanaan aktivitas harian dan mingguan, interaksi bimbingan, hingga perolehan nilai akhir.

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Gerbang Pendaftaran:** [`src/pages/PendaftaranProgram/PendaftaranProgram.tsx`](file:///d:/SPLK-FE/src/pages/PendaftaranProgram/PendaftaranProgram.tsx)
- **Mahasiswa Magang:**
  - [`src/pages/magang/mahasiswa/Dashboard/Dashboard.tsx`](file:///d:/SPLK-FE/src/pages/magang/mahasiswa/Dashboard/Dashboard.tsx)
  - [`src/pages/magang/mahasiswa/TempatMagang/TempatMagang.tsx`](file:///d:/SPLK-FE/src/pages/magang/mahasiswa/TempatMagang/TempatMagang.tsx)
  - [`src/pages/magang/mahasiswa/Jurnal/JurnalMagang.tsx`](file:///d:/SPLK-FE/src/pages/magang/mahasiswa/Jurnal/JurnalMagang.tsx)
  - [`src/pages/magang/mahasiswa/DokumenMagang/DokumenMagang.tsx`](file:///d:/SPLK-FE/src/pages/magang/mahasiswa/DokumenMagang/DokumenMagang.tsx)
- **Mahasiswa KKN:**
  - [`src/pages/KKN/mahasiswa/DashboardKKN/Dashboard.tsx`](file:///d:/SPLK-FE/src/pages/KKN/mahasiswa/DashboardKKN/Dashboard.tsx)
  - [`src/pages/KKN/mahasiswa/TempatKKN/TempatKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/mahasiswa/TempatKKN/TempatKKN.tsx)
  - [`src/pages/KKN/mahasiswa/JurnalKKN/JurnalKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/mahasiswa/JurnalKKN/JurnalKKN.tsx)
  - [`src/pages/KKN/mahasiswa/BlogKKN/BlogKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/mahasiswa/BlogKKN/BlogKKN.tsx)
  - [`src/pages/KKN/mahasiswa/PenilaianKKN/PenilaianKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/mahasiswa/PenilaianKKN/PenilaianKKN.tsx)
- **Mahasiswa Asistensi Mengajar (AM):**
  - [`src/pages/AM/mahasiswa/DashboardAM/DashboardAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/mahasiswa/DashboardAM/DashboardAM.tsx)
  - [`src/pages/AM/mahasiswa/TempatAM/TempatAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/mahasiswa/TempatAM/TempatAM.tsx)
  - [`src/pages/AM/mahasiswa/JurnalHarianAM/JurnalHarianAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/mahasiswa/JurnalHarianAM/JurnalHarianAM.tsx)
  - [`src/pages/AM/mahasiswa/RuangKolaboratifAM/RuangKolaboratifAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/mahasiswa/RuangKolaboratifAM/RuangKolaboratifAM.tsx)
  - [`src/pages/AM/mahasiswa/UnduhInstrumenAM/UnduhInstrumenAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/mahasiswa/UnduhInstrumenAM/UnduhInstrumenAM.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-mahasiswa-lifecycle.bpmn`](../diagrams/bpmn-mahasiswa-lifecycle.bpmn)
- **Visual Preview (SVG):**

![Mahasiswa Lifecycle Preview](../diagrams/bpmn-mahasiswa-lifecycle.svg)

---

## 4. Alur Proses Detail
1. **Pemilihan & Pendaftaran Program (`/pendaftaran-program`):**
   Mahasiswa melihat daftar 3 program (Magang, KKN, Asistensi Mengajar).
   *Aturan Sistem:* Hanya boleh ada 1 program aktif dengan status `"Sedang Berlangsung"`. Jika sudah terdaftar pada satu program, pendaftaran ke program lain ditolak hingga program aktif selesai.
2. **Percabangan Program:**
   - **Jalur Magang:**
     - Memilih tempat magang yang tersedia dari katalog mitra atau mengajukan usulan instansi baru.
     - Mengetahui Dosen Pembimbing dan Mentor Lapangan.
     - Mengisi Jurnal Harian (tanggal, jam, judul, deskripsi kegiatan kerja) dan Logbook Mingguan.
     - Mengunggah surat penerimaan dan laporan akhir magang.
   - **Jalur KKN:**
     - Melihat alokasi desa penempatan dan dosen DPL.
     - Mengisi Jurnal Harian kegiatan kemasyarakatan.
     - Menulis dan mempublikasikan artikel kegiatan kelompok pada Blog KKN.
     - Mengunggah Laporan Rencana Kerja serta Laporan Individu KKN.
   - **Jalur Asistensi Mengajar (AM):**
     - Mengonfirmasi penempatan sekolah mitra, Dosen AM, dan Guru Pamong.
     - Mengunduh instrumen penilaian dan panduan observasi.
     - Mengisi Jurnal Harian aktivitas observasi/pengajaran di kelas.
     - Masuk ke Ruang Kolaboratif untuk merancang program kerja (Proker) dan berdiskusi.
     - Mengunggah berkas tagihan (Modul Ajar/RPP dan laporan akhir).
3. **Penyelesaian & Rekapitulasi Nilai:** Mahasiswa melihat nilai akhir, umpan balik pembimbing, dan konversi SKS di dashboard program masing-masing.
4. **End Event:** Mahasiswa dinyatakan lulus program MBKM/SPLK.
