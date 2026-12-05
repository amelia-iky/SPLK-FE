# Dokumentasi BPMN: Operator Asistensi Mengajar (AM) Operational Workflow

## 1. Ringkasan Proses
Operator Asistensi Mengajar (AM) bertanggung jawab atas tata kelola program pengajaran mahasiswa di satuan pendidikan formal (SD, SMP, SMA/SMK mitra). Proses mencakup pendataan sekolah, pemetaan peserta, pairing Dosen AM dengan Guru Pamong, konfigurasi instrumen evaluasi, pemantauan log aktivitas, hingga kalkulasi nilai terpadu 50:50.

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Data & Pemetaan Sekolah:**
  - [`src/pages/AM/OperatorAM/DataSekolah/DataSekolahAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/OperatorAM/DataSekolah/DataSekolahAM.tsx)
  - [`src/pages/AM/OperatorAM/PemetaanSekolah/PemetaanSekolahAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/OperatorAM/PemetaanSekolah/PemetaanSekolahAM.tsx)
- **Periode & Prasyarat:**
  - [`src/pages/AM/OperatorAM/Periode/PeriodeAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/OperatorAM/Periode/PeriodeAM.tsx)
  - [`src/pages/AM/OperatorAM/PrasyaratAM/PrasyaratAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/OperatorAM/PrasyaratAM/PrasyaratAM.tsx)
- **Pengaturan Penilaian & Jenis Berkas:**
  - [`src/pages/AM/OperatorAM/PengaturanPenilaian/PengaturanPenilaianAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/OperatorAM/PengaturanPenilaian/PengaturanPenilaianAM.tsx)
  - [`src/pages/AM/OperatorAM/JenisBerkas/JenisBerkasAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/OperatorAM/JenisBerkas/JenisBerkasAM.tsx)
- **Log Aktivitas & SPD:**
  - [`src/pages/AM/OperatorAM/LogActAM/LogActAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/OperatorAM/LogActAM/LogActAM.tsx)
  - [`src/pages/AM/OperatorAM/SuratPerjalanan/SuratPerjalananAM.tsx`](file:///d:/SPLK-FE/src/pages/AM/OperatorAM/SuratPerjalanan/SuratPerjalananAM.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-operator-am.bpmn`](../diagrams/bpmn-operator-am.bpmn)
- **Visual Preview (SVG):**

![Operator AM Preview](../diagrams/bpmn-operator-am.svg)

---

## 4. Alur Proses Detail
1. **Master Data Sekolah:** Input basis data sekolah mitra (NPSN, Nama Sekolah, Alamat, Jenjang Pendidikan, Kuota Penerimaan Siswa).
2. **Konfigurasi Periode & Prasyarat Matakuliah:** Menentukan prasyarat SKS tempuh dan matakuliah kependidikan wajib sebelum mahasiswa diizinkan mendaftar AM.
3. **Pemetaan Peserta ke Sekolah:** Mengalokasikan mahasiswa program studi kependidikan ke sekolah mitra yang membutuhkan guru praktikan.
4. **Penetapan Pasangan Pembimbing (Pairing):** Menentukan Dosen Pembimbing AM dari universitas dan menugaskan Guru Pamong dari sekolah bersangkutan untuk membimbing mahasiswa secara tandem.
5. **Konfigurasi Instrumen & Tagihan:**
   - Setting instrumen observasi sekolah, praktik pembelajaran terbimbing, dan mandiri.
   - Penetapan format berkas tagihan (RPP, Modul Ajar, Media Pembelajaran, Laporan Refleksi).
6. **Monitoring Aktivitas & Monev:** Mengawasi rekam jejak pada Log Aktivitas AM dan memantau status tagihan mahasiswa di lapangan.
7. **Kalkulasi Rekapitulasi Nilai Otomatis:**
   Sistem menerapkan formula gabungan:
   $$\text{Nilai Akhir} = (\text{Nilai Guru Pamong} \times 0.5) + (\text{Nilai Dosen AM} \times 0.5)$$
8. **Approval SPD Kunjungan:** Memvalidasi pengajuan Surat Perjalanan Dinas bagi dosen yang melaksanakan supervisi dan penarikan mahasiswa di sekolah.
9. **End Event:** Evaluasi program AM tuntas, sertifikat dan nilai MBKM diterbitkan.
