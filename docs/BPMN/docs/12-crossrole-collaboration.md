# Dokumentasi BPMN: End-to-End Cross-Role Collaboration Pool

## 1. Ringkasan Proses
Diagram Kolaborasi Lintas Peran (Swimlane Collaboration Pool) memodelkan alur interaksi terpadu antara 4 kelompok entitas utama: **Mahasiswa**, **Dosen Pembimbing & Penguji**, **Mitra Lapangan & Guru Pamong**, serta **Operator Program & Admin Master** sepanjang satu siklus penuh program pembelajaran luar kampus.

## 2. File Sumber di Codebase (Implementasi Nyata)
- Seluruh modul pada folder `src/pages/` terintegrasi melalui state alur penempatan, jurnal, validasi, dan penilaian multi-pihak.

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-crossrole-collaboration.bpmn`](../diagrams/bpmn-crossrole-collaboration.bpmn)
- **Visual Preview (SVG):**

![Cross-Role Collaboration Preview](../diagrams/bpmn-crossrole-collaboration.svg)

---

## 4. Alur Interaksi Lintas Swimlane
```
[Mahasiswa]                 [Dosen]                 [Mitra / Guru]              [Operator]
     |                         |                           |                         |
1. Daftar Program -----------> |                           |                         |
     |                         |                           |                         v
     |                         |                           |                   2. Verifikasi Mitra
     |                         |                           |                      & Ploting Pembimbing
     v                         |                           |                         |
3. Isi Jurnal Harian --------> 4. Validasi Jurnal -------> 5. Bimbingan Lapangan     |
   & Logbook Mingguan          |                           |                         |
     |                         | (Butuh Monev Lapangan)    |                         |
     |                         6. Ajukan SPD ------------> | ----------------------> 7. Verifikasi
     |                         |<------------------------- | <----------------------    & Approve SPD
     |                         v                           |                         |
8. Unggah Laporan Final -----> 9. Penilaian Dosen          |                         |
   & Tagihan                   |  (50% / Ujian / Bimbingan)|                         |
     |                         |                           10. Penilaian Pamong/Mitra|
     |                         |                               (50% / Mentor)        |
     |                         \---------------------------\           /-------------/
     |                                                      v         v
     |                                                11. Rekap Nilai Akhir
     v                                                    & Konversi SKS
12. Nilai & Kelulusan Rilis <-------------------------------------/
```

1. **Fase 1 - Pendaftaran & Ploting:**
   - Mahasiswa mendaftar program di portal `/pendaftaran-program`.
   - Operator program memverifikasi kuota, menyetujui tempat mitra/sekolah, dan memetakan Dosen Pembimbing Lapangan serta Mentor/Guru Pamong.
2. **Fase 2 - Pelaksanaan & Monitoring:**
   - Mahasiswa melaksanakan kegiatan dan secara berkala mengisi Jurnal Harian serta Logbook Mingguan.
   - Dosen memeriksa dan memvalidasi logbook, memberikan umpan balik revisi jika diperlukan.
   - Mitra industri / Guru pamong memantau kehadiran fisik dan kinerja mahasiswa di lapangan.
   - Dosen mengajukan SPD Kunjungan Supervisi yang diverifikasi dan disetujui oleh Operator.
3. **Fase 3 - Pelaporan & Penilaian Multi-Stakeholder:**
   - Mahasiswa mengunggah berkas tagihan, modul pembelajaran, dan laporan akhir program.
   - Mitra Industri / Guru Pamong menginput nilai kinerja lapangan (bobot 50%).
   - Dosen Pembimbing & Penguji menginput nilai bimbingan dan nilai ujian (bobot 50%).
   - Operator mengunci seluruh penilaian, melakukan rekapitulasi akhir, dan menerbitkan konversi nilai akademik mahasiswa.
