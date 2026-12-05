# Dokumentasi BPMN: Dosen Asistensi Mengajar (AM) Supervision Workflow

## 1. Ringkasan Proses
Dosen Asistensi Mengajar membimbing mahasiswa di sekolah mitra dalam dua fase utama: **Aktivitas Orientasi & Observasi** serta **Aktivitas Pengembangan & Implementasi**, menggunakan sistem interaksi modal terintegrasi (Modal Jurnal, Tagihan, Diskusi Daring, dan Penilaian Dosen 50%).

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Dashboard & Bimbingan:**
  - [`src/pages/AM/DosenAM/Dashboard/DashboardDosenAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/Dashboard/DashboardDosenAM.tsx)
  - [`src/pages/AM/DosenAM/AktivitasBimbingan/AktivitasOrientasiObservasi.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/AktivitasBimbingan/AktivitasOrientasiObservasi.tsx)
  - [`src/pages/AM/DosenAM/AktivitasBimbingan/AktivitasPengembanganImplementasi.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/AktivitasBimbingan/AktivitasPengembanganImplementasi.tsx)
  - [`src/pages/AM/DosenAM/RiwayatBimbingan/RiwayatBimbingan.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/RiwayatBimbingan/RiwayatBimbingan.tsx)
- **Komponen Modal Interaktif:**
  - [`src/pages/AM/DosenAM/components/ModalPenilaian.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/components/ModalPenilaian.tsx)
  - [`src/pages/AM/DosenAM/components/ModalJurnal.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/components/ModalJurnal.tsx)
  - [`src/pages/AM/DosenAM/components/ModalKonfirmasiTagihan.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/components/ModalKonfirmasiTagihan.tsx)
  - [`src/pages/AM/DosenAM/components/ModalDiskusiDaring.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/components/ModalDiskusiDaring.tsx)
  - [`src/pages/AM/DosenAM/components/ModalProker.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/components/ModalProker.tsx)
- **SPD AM:**
  - [`src/pages/AM/DosenAM/SPD/BookingSPD.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/SPD/BookingSPD.tsx)
  - [`src/pages/AM/DosenAM/SPD/RiwayatSPD.tsx`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/SPD/RiwayatSPD.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-dosen-am.bpmn`](../diagrams/bpmn-dosen-am.bpmn)
- **Visual Preview (SVG):**

![Dosen AM Preview](../diagrams/bpmn-dosen-am.svg)

---

## 4. Alur Proses Detail
1. **Akses Dashboard Dosen AM:** Melihat statistik mahasiswa di sekolah binaan.
2. **Aktivitas Orientasi & Observasi:**
   - Dosen membuka daftar mahasiswa, lalu melakukan *Expand Row* pada mahasiswa target.
   - **Periksa Jurnal (Modal Jurnal):** Membaca catatan aktivitas observasi iklim sekolah, manajemen kelas, dan karakteristik peserta didik.
   - **Konfirmasi Tagihan (Modal Konfirmasi Tagihan):** Memeriksa kelengkapan laporan observasi dan mengubah status tagihan menjadi *Lengkap* atau *Belum Lengkap*.
   - **Diskusi Daring (Modal Diskusi Daring):** Berkomunikasi secara teks dan membagikan tautan video conference (vicon) bimbingan.
   - **Input Nilai Dosen (Modal Penilaian):** Memasukkan nilai dosen (bobot 50%).
3. **Kalkulasi Nilai Akhir Otomatis:**
   $$\text{Nilai Akhir} = (\text{nilaiPamong} \times 0.5) + (\text{nilaiDosen} \times 0.5)$$
   Status mahasiswa otomatis diperbarui menjadi *Sudah Dinilai*.
4. **Aktivitas Pengembangan & Implementasi:**
   - Dosen meninjau program kerja mahasiswa (Modal Proker) dan rencana modul pengajaran.
5. **Booking SPD Kunjungan Sekolah Mitra:** Dosen membuat permohonan perjalanan dinas untuk visitasi dan supervisi ke sekolah.
6. **End Event:** Evaluasi pembimbingan AM tuntas.
