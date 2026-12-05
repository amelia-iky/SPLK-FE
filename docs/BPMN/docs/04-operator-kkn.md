# Dokumentasi BPMN: Operator KKN Operational Workflow

## 1. Ringkasan Proses
Operator KKN mengelola siklus pelaksanaan Kuliah Kerja Nyata (KKN), meliputi konfigurasi periode, struktur wilayah penempatan bertingkat (Kabupaten, Kecamatan, Desa), pemetaan mahasiswa multi-disiplin per desa, penetapan DPL & Penguji Ujian Desa, pengawasan blog dan kunjungan lapangan, rekap nilai ujian desa, hingga publikasi running text.

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Periode & Detail Desa:**
  - [`src/pages/KKN/OperatorKKN/Periode/PeriodeKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/OperatorKKN/Periode/PeriodeKKN.tsx)
  - [`src/pages/KKN/OperatorKKN/Periode/DetailDesa/DetailDesa.tsx`](file:///d:/SPLK-FE/src/pages/KKN/OperatorKKN/Periode/DetailDesa/DetailDesa.tsx)
- **Master Lokasi:** [`src/pages/KKN/OperatorKKN/Lokasi/LokasiKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/OperatorKKN/Lokasi/LokasiKKN.tsx)
- **Monitoring & Running Text:**
  - [`src/pages/KKN/OperatorKKN/RunningText/RunningText.tsx`](file:///d:/SPLK-FE/src/pages/KKN/OperatorKKN/RunningText/RunningText.tsx)
  - [`src/pages/KKN/OperatorKKN/Pengumuman/PengumumanKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/OperatorKKN/Pengumuman/PengumumanKKN.tsx)
- **SPD KKN:** [`src/pages/KKN/OperatorKKN/SPD/SPDKKN.tsx`](file:///d:/SPLK-FE/src/pages/KKN/OperatorKKN/SPD/SPDKKN.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-operator-kkn.bpmn`](../diagrams/bpmn-operator-kkn.bpmn)
- **Visual Preview (SVG):**

![Operator KKN Preview](../diagrams/bpmn-operator-kkn.svg)

---

## 4. Alur Proses Detail
1. **Konfigurasi Periode KKN:** Penentuan tahun akademik, skema KKN (Reguler / Tematik), dan target kuota peserta.
2. **Master Wilayah Bertingkat:**
   - Input Kabupaten (misal: Buleleng, Tabanan, Badung, Gianyar, Klungkung).
   - Input Kecamatan di bawah kabupaten terkait.
   - Input Desa / Kelurahan tujuan KKN lengkap dengan ID Kelompok (misal: ID Kelompok 4360 - Desa Sumberkima).
3. **Detail Desa & Pemetaan Komposisi Kelompok:**
   - Operator membuka halaman Detail Desa.
   - Melakukan pemetaan mahasiswa agar setiap desa memiliki representasi prodi yang seimbang (Sains, Teknologi, Pendidikan, Sosial, Hukum).
   - Menetapkan Dosen Pembimbing Lapangan (DPL) yang mengampu desa binaan.
   - Menetapkan Dosen Penguji Ujian KKN untuk mengevaluasi presentasi luaran kelompok.
4. **Monitoring Pelaksanaan KKN:**
   - Memantau artikel dan galeri kegiatan pada Blog Kelompok KKN.
   - Memeriksa unggahan foto dan bukti kehadiran DPL saat kunjungan monitoring ke desa.
5. **Rekapitulasi Nilai KKN:**
   - Memadukan Nilai Pembimbing (evaluasi laporan individu: 4 aspek bobot total 100%) dan Nilai Ujian Desa (presentasi kelompok: 4 aspek bobot @ 25%).
6. **Administrasi SPD & Publikasi Running Text:**
   - Menyetujui pengajuan SPD perjalanan DPL ke desa binaan.
   - Memperbarui running text pengumuman pada dashboard pengguna terkait jadwal ujian atau batas pengumpulan berkas.
7. **End Event:** Program KKN ditutup dan yudisium nilai diterbitkan.
