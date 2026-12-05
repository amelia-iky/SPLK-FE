# Dokumentasi BPMN: Guru Pamong AM Mentoring & Grading Workflow

## 1. Ringkasan Proses
Guru Pamong (guru senior di sekolah mitra) bertindak sebagai pendamping harian mahasiswa di kelas, memvalidasi kehadiran, memberikan arahan praktis pembelajaran, memeriksa pemenuhan tagihan sekolah, serta memberikan nilai pamong (50%).

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Dashboard & Bimbingan:**
  - [`src/pages/AM/GuruAM/Dashboard/DashboardGuruAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/GuruAM/Dashboard/DashboardGuruAM.tsx)
  - [`src/pages/AM/GuruAM/AktivitasBimbingan/AktivitasOrientasiObservasi.tsx`](file:///d:/SPLK-FE/src/pages/AM/GuruAM/AktivitasBimbingan/AktivitasOrientasiObservasi.tsx)
  - [`src/pages/AM/GuruAM/AktivitasBimbingan/AktivitasPengembanganImplementasi.tsx`](file:///d:/SPLK-FE/src/pages/AM/GuruAM/AktivitasBimbingan/AktivitasPengembanganImplementasi.tsx)
  - [`src/pages/AM/GuruAM/RiwayatBimbingan/RiwayatBimbingan.tsx`](file:///d:/SPLK-FE/src/pages/AM/GuruAM/RiwayatBimbingan/RiwayatBimbingan.tsx)
- **Komponen Modal Guru:**
  - [`src/pages/AM/GuruAM/components/ModalPenilaianGuru.tsx`](file:///d:/SPLK-FE/src/pages/AM/GuruAM/components/ModalPenilaianGuru.tsx)
  - [`src/pages/AM/GuruAM/components/ModalJurnalGuru.tsx`](file:///d:/SPLK-FE/src/pages/AM/GuruAM/components/ModalJurnalGuru.tsx)
  - [`src/pages/AM/GuruAM/components/ModalKonfirmasiTagihanGuru.tsx`](file:///d:/SPLK-FE/src/pages/AM/GuruAM/components/ModalKonfirmasiTagihanGuru.tsx)
  - [`src/pages/AM/GuruAM/components/ModalDiskusiGuru.tsx`](file:///d:/SPLK-FE/src/pages/AM/GuruAM/components/ModalDiskusiGuru.tsx)
  - [`src/pages/AM/GuruAM/components/ModalProkerGuru.tsx`](file:///d:/SPLK-FE/src/pages/AM/GuruAM/components/ModalProkerGuru.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-guru-am.bpmn`](../diagrams/bpmn-guru-am.bpmn)
- **Visual Preview (SVG):**

![Guru Pamong Preview](../diagrams/bpmn-guru-am.svg)

---

## 4. Alur Proses Detail
1. **Akses Dashboard Guru Pamong:** Melihat daftar mahasiswa praktikan yang ditempatkan di kelas/sekolahnya.
2. **Review Aktivitas Observasi di Sekolah:**
   - Expand baris mahasiswa binaan.
   - **Periksa Jurnal (Modal Jurnal Guru):** Memvalidasi aktivitas mahasiswa dalam observasi perangkat pembelajaran dan tata tertib sekolah.
   - **Bimbingan Praktis (Modal Diskusi Guru):** Memberikan masukan teknis mengenai pedagogik, penguasaan kelas, dan komunikasi dengan siswa.
   - **Konfirmasi Tagihan (Modal Konfirmasi Tagihan Guru):** Memverifikasi kelengkapan berkas fisik/digital tagihan observasi.
3. **Input Nilai Pamong (Modal Penilaian Guru):**
   - Guru Pamong memasukkan skor nilai pamong (bobot 50%).
   - Sistem melakukan sinkronisasi dengan skor dosen:
     $$\text{Nilai Akhir} = (\text{nilaiPamong} \times 0.5) + (\text{nilaiDosen} \times 0.5)$$
4. **Pendampingan Praktik Mengajar Terbimbing & Mandiri:**
   - Guru Pamong mendampingi mahasiswa saat mengajar nyata di depan kelas.
   - Memeriksa RPP/Modul Ajar serta kesesuaian media ajar sebelum pembelajaran dimulai.
5. **End Event:** Tugas pendampingan dan penilaian Guru Pamong selesai.
