# Dokumentasi BPMN: Dosen Magang Supervision & Assessment Workflow

## 1. Ringkasan Proses
Dosen Magang memiliki peran ganda: sebagai **Dosen Pembimbing** yang mendampingi dan memvalidasi aktivitas mahasiswa, serta sebagai **Dosen Penguji** yang menguji laporan dan sidang magang mahasiswa.

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Dashboard & Bimbingan:**
  - [`src/pages/magang/Dosen/Dashboard/DashboardDosen.tsx`](file:///d:/SPLK-FE/src/pages/magang/Dosen/Dashboard/DashboardDosen.tsx)
  - [`src/pages/magang/Dosen/Bimbingan/BimbinganDosen.tsx`](file:///d:/SPLK-FE/src/pages/magang/Dosen/Bimbingan/BimbinganDosen.tsx)
  - [`src/pages/magang/Dosen/Bimbingan/DetailBimbinganDosen.tsx`](file:///d:/SPLK-FE/src/pages/magang/Dosen/Bimbingan/DetailBimbinganDosen.tsx)
- **Validasi Jurnal & Logbook:**
  - [`src/pages/magang/Dosen/JurnalHarian/JurnalHarianDosen.tsx`](file:///d:/SPLK-FE/src/pages/magang/Dosen/JurnalHarian/JurnalHarianDosen.tsx)
  - [`src/pages/magang/Dosen/Logbook/LogbookDosen.tsx`](file:///d:/SPLK-FE/src/pages/magang/Dosen/Logbook/LogbookDosen.tsx)
- **Penilaian & SPD:**
  - [`src/pages/magang/Dosen/Penilaian/PenilaianDosen.tsx`](file:///d:/SPLK-FE/src/pages/magang/Dosen/Penilaian/PenilaianDosen.tsx)
  - [`src/pages/magang/Dosen/SPD/SPDDosen.tsx`](file:///d:/SPLK-FE/src/pages/magang/Dosen/SPD/SPDDosen.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-dosen-magang.bpmn`](../diagrams/bpmn-dosen-magang.bpmn)
- **Visual Preview (SVG):**

![Dosen Magang Preview](../diagrams/bpmn-dosen-magang.svg)

---

## 4. Alur Proses Detail
1. **Akses Dashboard Dosen Magang:** Melihat statistik mahasiswa bimbingan, aktivitas terbaru, dan jadwal monitoring.
2. **Review Mahasiswa Bimbingan:** Dosen membuka menu Bimbingan untuk melihat profil, tempat magang, dan mentor mahasiswa.
3. **Validasi Jurnal & Logbook:**
   - Dosen memeriksa catatan jurnal harian pekerjaan mahasiswa di mitra.
   - Dosen memeriksa laporan logbook mingguan:
     * Jika kualitas laporan belum sesuai standar: Memberikan umpan balik / status *Perlu Revisi*.
     * Jika sesuai: Memberikan status *Disetujui*.
4. **Pengajuan SPD Monitoring Lapangan:** Dosen mengisi formulir permohonan Surat Perjalanan Dinas untuk visitasi langsung ke kantor mitra magang.
5. **Penilaian Magang Sesuai Penugasan:**
   - **Sebagai Pembimbing:** Memasukkan nilai proses bimbingan dan kualitas dokumen laporan akhir magang.
   - **Sebagai Penguji:** Memasukkan nilai saat pelaksanaan ujian/sidang presentasi magang.
6. **End Event:** Nilai tersimpan dan terverifikasi di sistem penilaian terpusat.
