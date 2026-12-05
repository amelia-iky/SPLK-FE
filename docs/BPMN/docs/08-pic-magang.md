# Dokumentasi BPMN: PIC Magang / Kejur Operational Workflow

## 1. Ringkasan Proses
PIC Magang (Penanggung Jawab Magang Tingkat Program Studi / Ketua Jurusan) berperan dalam validasi kelayakan mitra magang, penetapan dosen pembimbing dan penguji prodi, pengawasan bimbingan, serta finalisasi penilaian magang di lingkungan prodinya.

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Dashboard & Verifikasi Tempat:**
  - [`src/pages/magang/PICMagang/Dashboard/Dashboard.tsx`](file:///d:/SPLK-FE/src/pages/magang/PICMagang/Dashboard/Dashboard.tsx)
  - [`src/pages/magang/PICMagang/TempatPIC/TempatPIC.tsx`](file:///d:/SPLK-FE/src/pages/magang/PICMagang/TempatPIC/TempatPIC.tsx)
- **Manajemen Ploting Magang:**
  - [`src/pages/magang/PICMagang/ManajemenMagang/ManajemenMagang.tsx`](file:///d:/SPLK-FE/src/pages/magang/PICMagang/ManajemenMagang/ManajemenMagang.tsx)
  - [`src/pages/magang/PICMagang/Mentor/Mentor.tsx`](file:///d:/SPLK-FE/src/pages/magang/PICMagang/Mentor/Mentor.tsx)
- **Pengawasan & Manajemen Penilaian:**
  - [`src/pages/magang/PICMagang/LogbookBimbingan/LogbookBimbingan.tsx`](file:///d:/SPLK-FE/src/pages/magang/PICMagang/LogbookBimbingan/LogbookBimbingan.tsx)
  - [`src/pages/magang/PICMagang/ManajemenPenilaian/ManajemenPenilaian.tsx`](file:///d:/SPLK-FE/src/pages/magang/PICMagang/ManajemenPenilaian/ManajemenPenilaian.tsx)
  - [`src/pages/magang/PICMagang/PenilaianMagang/PenilaianMagang.tsx`](file:///d:/SPLK-FE/src/pages/magang/PICMagang/PenilaianMagang/PenilaianMagang.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-pic-magang.bpmn`](../diagrams/bpmn-pic-magang.bpmn)
- **Visual Preview (SVG):**

![PIC Magang Preview](../diagrams/bpmn-pic-magang.svg)

---

## 4. Alur Proses Detail
1. **Verifikasi Usulan Tempat Magang Mitra:**
   PIC memeriksa pengajuan instansi mitra baru:
   - Evaluasi kesesuaian kompetensi profil lulusan prodi dengan deskripsi tugas di mitra.
   - Status: *Disetujui* (tambah kuota) atau *Ditolak* (disertai alasan evaluasi).
2. **Penetapan Kuartet Pembimbingan Magang:**
   - Menetapkan Dosen Pembimbing dari dosen prodi.
   - Menetapkan Mentor Lapangan dari staf mitra.
   - Menetapkan Dosen Penguji Sidang Magang.
3. **Penguncian Ploting (Lock Placement):** PIC mengunci data penempatan mahasiswa agar tidak terjadi perubahan sepihak.
4. **Pengawasan Logbook Bimbingan:** PIC memantau riwayat bimbingan antara dosen dan mahasiswa, memastikan tidak ada mahasiswa yang tertinggal.
5. **Manajemen & Rekapitulasi Nilai Magang:**
   - Memeriksa kelengkapan nilai dari ketiga komponen penilai (Mitra, Pembimbing, Penguji).
   - Menyetujui rekapitulasi nilai akhir prodi.
6. **End Event:** Administrasi magang tingkat program studi dinyatakan tuntas.
