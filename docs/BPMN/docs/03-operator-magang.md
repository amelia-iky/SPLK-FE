# Dokumentasi BPMN: Operator Magang Operational Workflow

## 1. Ringkasan Proses
Operator Magang bertindak sebagai pengelola utama penyelenggaraan program magang MBKM, mulai dari pembukaan periode, validasi instansi tempat magang, pemetaan multi-aktor (mahasiswa, dosen, mentor, penguji), pemantauan logbook, rekapitulasi penilaian akhir, hingga administrasi Surat Perjalanan Dinas (SPD).

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Periode Magang:** [`src/pages/magang/OperatorMagang/PeriodeMagang/PeriodeMagang.tsx`](file:///d:/SPLK-FE/src/pages/magang/OperatorMagang/PeriodeMagang/PeriodeMagang.tsx)
- **Tempat Magang:** [`src/pages/magang/OperatorMagang/TempatMagang/TempatMagang.tsx`](file:///d:/SPLK-FE/src/pages/magang/OperatorMagang/TempatMagang/TempatMagang.tsx)
- **Manajemen Ploting:** [`src/pages/magang/OperatorMagang/ManajemenMagang/ManajemenMagang.tsx`](file:///d:/SPLK-FE/src/pages/magang/OperatorMagang/ManajemenMagang/ManajemenMagang.tsx)
- **Monitoring Jurnal & Logbook:**
  - [`src/pages/magang/OperatorMagang/JurnalHarian/JurnalHarian.tsx`](file:///d:/SPLK-FE/src/pages/magang/OperatorMagang/JurnalHarian/JurnalHarian.tsx)
  - [`src/pages/magang/OperatorMagang/LogbookBimbingan/LogbookBimbingan.tsx`](file:///d:/SPLK-FE/src/pages/magang/OperatorMagang/LogbookBimbingan/LogbookBimbingan.tsx)
- **Rekapitulasi Penilaian:** [`src/pages/magang/OperatorMagang/PenilaianMagang/PenilaianMagang.tsx`](file:///d:/SPLK-FE/src/pages/magang/OperatorMagang/PenilaianMagang/PenilaianMagang.tsx)
- **Surat & SPD:**
  - [`src/pages/magang/OperatorMagang/Surat/Surat.tsx`](file:///d:/SPLK-FE/src/pages/magang/OperatorMagang/Surat/Surat.tsx)
  - [`src/pages/magang/OperatorMagang/SPDMagang/SPDMagang.tsx`](file:///d:/SPLK-FE/src/pages/magang/OperatorMagang/SPDMagang/SPDMagang.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-operator-magang.bpmn`](../diagrams/bpmn-operator-magang.bpmn)
- **Visual Preview (SVG):**

![Operator Magang Preview](../diagrams/bpmn-operator-magang.svg)

---

## 4. Alur Proses Detail
1. **Setup Periode Magang:** Operator membuat periode magang baru dengan menentukan tanggal pendaftaran, tanggal pelaksanaan, kuota maksimal mahasiswa, dan status keaktifan periode.
2. **Verifikasi Tempat Magang:** Operator memeriksa usulan tempat magang (kategori Internal Universitas maupun Eksternal Mitra Industri).
   - Jika ditolak: Status diset menjadi *Ditolak* disertai alasan tertulis.
   - Jika disetujui: Status diperbarui menjadi *Disetujui* dan masuk ke daftar instansi yang dapat dipilih mahasiswa.
3. **Manajemen Magang (Ploting 4 Aktor):**
   Operator memastikan setiap mahasiswa memiliki kuartet pembimbingan lengkap:
   - Penetapan Instansi Tempat Magang (`statusTempat: 'Disetujui'`).
   - Penetapan Dosen Pembimbing Lapangan (`statusDosen: 'Telah Ditetapkan'`).
   - Penetapan Mentor Industri dari Mitra (`statusMentor: 'Ditetapkan'`).
   - Penetapan Dosen Penguji Sidang Magang (`statusPenguji: 'Telah Ditetapkan'`).
   Jika seluruh elemen terpenuhi, status mahasiswa berubah dari *Belum Lengkap* menjadi *Lengkap*.
4. **Monitoring Aktivitas Mahasiswa:** Operator memantau frekuensi pengisian Jurnal Harian dan kepatuhan pengisian Logbook Mingguan mahasiswa.
5. **Rekapitulasi & Kunci Penilaian:** Operator menghimpun skor dari Mentor Mitra, Dosen Pembimbing, dan Dosen Penguji, memverifikasi tidak ada nilai yang kosong, lalu mengunci penilaian akhir.
6. **Administrasi Surat & SPD:** Operator mencetak surat tugas dan memvalidasi pengajuan SPD perjalanan dinas dosen yang melakukan monitoring ke kantor mitra.
7. **End Event:** Periode magang berakhir, nilai akhir dikirimkan ke transkrip akademik.
