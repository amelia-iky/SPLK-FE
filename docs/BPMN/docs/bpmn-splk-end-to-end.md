# Dokumentasi BPMN Terintegrasi: SPLK End-to-End Business Process Model

## 1. Ringkasan Eksekutif
Dokumen ini merupakan penjelasan komprehensif dari diagram utama **`bpmn-splk-end-to-end.bpmn`**, yaitu **satu kesatuan model proses bisnis BPMN 2.0 terintegrasi** yang memetakan seluruh peran pengguna, alur kerja, validasi, dan relasi multi-pihak pada Sistem Pembelajaran Luar Kampus (SPLK) Undiksha.

Diagram ini **bukan sekadar kumpulan alur terpisah yang ditempelkan berdampingan**, melainkan satu rantai nilai (*value chain*) proses yang berkesinambungan dari awal hingga akhir (*end-to-end*), mencakup:
1. Inisialisasi master data oleh Administrator.
2. Pengaturan periode dan katalog program oleh masing-masing Operator.
3. Gerbang pendaftaran tunggal mahasiswa dengan aturan seleksi 1 program aktif.
4. Ploting multi-aktor (Mahasiswa, Dosen, Mitra/Sekolah, Penguji).
5. Pelaksanaan kegiatan harian/mingguan dan validasi logbook.
6. Supervisi lapangan serta tata kelola Surat Perjalanan Dinas (SPD).
7. Pelaporan akhir dan pemenuhan berkas tagihan.
8. Evaluasi dan penilaian berbobot multi-stakeholder.
9. Rekapitulasi nilai akhir, konversi SKS, dan yudisium kelulusan program.

---

## 2. Diagram Visual Terintegrasi (BPMN 2.0 Canvas)

File diagram utama dapat diakses langsung pada:
- **Model BPMN 2.0 XML:** [`../diagrams/bpmn-splk-end-to-end.bpmn`](../diagrams/bpmn-splk-end-to-end.bpmn)
- **Visual Preview (SVG Resolusi Tinggi):** [`../diagrams/bpmn-splk-end-to-end.svg`](../diagrams/bpmn-splk-end-to-end.svg)

### Pratinjau Visual:
![SPLK End-to-End Business Process Model](../diagrams/bpmn-splk-end-to-end.svg)

---

## 3. Matriks 10 Swimlane & Pemetaan Kode Sumber

Diagram tersusun dalam satu Collaboration Pool (*Sistem Pembelajaran Luar Kampus*) yang terbagi menjadi **10 Swimlane Horizontal**:

| No | Nama Swimlane / Role | Deskripsi Tanggung Jawab Utama | File Sumber Implementasi Nyata |
|:---:|---|---|---|
| **1** | **Admin Master Data** | Pengelolaan struktur akademik (Fakultas, Jurusan, Prodi) & pengguna (Mahasiswa, Dosen, Operator) | [`src/pages/AdminMaster/*`](file:///d:/SPLK-FE/src/pages/AdminMaster/) |
| **2** | **Operator Magang** | Buka periode magang, verifikasi tempat magang, kunci ploting lengkap, approval SPD, rekap nilai | [`src/pages/magang/OperatorMagang/*`](file:///d:/SPLK-FE/src/pages/magang/OperatorMagang/) |
| **3** | **Operator KKN** | Setup periode KKN, master wilayah (Kab-Kec-Desa), pemetaan prodi per desa, approval SPD, rekap nilai ujian | [`src/pages/KKN/OperatorKKN/*`](file:///d:/SPLK-FE/src/pages/KKN/OperatorKKN/) |
| **4** | **Operator Asistensi Mengajar (AM)** | Setup periode AM, pemetaan sekolah mitra, pairing dosen-guru pamong, approval SPD, rekap nilai 50:50 | [`src/pages/AM/OperatorAM/*`](file:///d:/SPLK-FE/src/pages/AM/OperatorAM/) |
| **5** | **Mahasiswa (Peserta SPLK)** | Pendaftaran program (1 aktif), pelaksanaan harian, unggah laporan/tagihan, pemantauan kelulusan | [`src/pages/PendaftaranProgram/*`](file:///d:/SPLK-FE/src/pages/PendaftaranProgram/), [`src/pages/{magang,KKN,AM}/mahasiswa/*`](file:///d:/SPLK-FE/src/pages/) |
| **6** | **PIC Magang / Kejur Prodi** | Verifikasi kelayakan mitra industri, ploting 4 aktor magang, verifikasi nilai mentor | [`src/pages/magang/PICMagang/*`](file:///d:/SPLK-FE/src/pages/magang/PICMagang/) |
| **7** | **Dosen Magang** | Validasi jurnal harian & logbook mingguan, pengajuan SPD monev mitra, penilaian pembimbing & penguji | [`src/pages/magang/Dosen/*`](file:///d:/SPLK-FE/src/pages/magang/Dosen/) |
| **8** | **Dosen KKN** | Pembimbingan desa binaan, review blog kelompok, bukti kunjungan monev, penilaian bimbingan (inline 4 aspek) & ujian desa (modal 4 aspek) | [`src/pages/KKN/Dosen/*`](file:///d:/SPLK-FE/src/pages/KKN/Dosen/) |
| **9** | **Dosen Asistensi Mengajar (AM)** | Bimbingan orientasi & proker implementasi, review jurnal, diskusi daring/vicon, booking SPD, penilaian dosen 50% | [`src/pages/AM/DosenAM/*`](file:///d:/SPLK-FE/src/pages/AM/DosenAM/) |
| **10** | **Guru Pamong AM** | Pendampingan praktik mengajar nyata di kelas, review modul ajar, bimbingan pedagogik, penilaian pamong 50% | [`src/pages/AM/GuruAM/*`](file:///d:/SPLK-FE/src/pages/AM/GuruAM/) |

---

## 4. Rincian Alur Proses Bisnis End-to-End (9 Fase Progresif)

### Fase 1: Inisialisasi Master Data (Admin)
- **Start Event:** Periode Tahun Akademik baru dimulai.
- Admin mengelola entitas institusi: Fakultas, Jurusan, dan Program Studi (`src/pages/AdminMaster/Akademik/`).
- Admin mendaftarkan dan memvalidasi pengguna: Mahasiswa (melalui import Excel/CSV), Dosen, Pendamping Lapangan, dan Operator Program (`src/pages/AdminMaster/Mahasiswa/`).
- Sequence flow menghubungkan kesiapan data master ke masing-masing Operator Program (Magang, KKN, Asistensi Mengajar).

### Fase 2: Konfigurasi Periode, Wilayah & Mitra (Operator)
Secara paralel, masing-masing Operator mengonfigurasi skema pelaksanaan program:
- **Operator Magang:** Menentukan kuota peserta dan memverifikasi katalog tempat magang (kategori Internal Universitas dan Eksternal Mitra Industri).
- **Operator KKN:** Menentukan kuota mahasiswa dan membangun struktur hierarki wilayah penempatan (Kabupaten -> Kecamatan -> Desa binaan).
- **Operator AM:** Menentukan kuota sekolah mitra (SD, SMP, SMA/SMK) dan menetapkan mata kuliah prasyarat SKS yang wajib dipenuhi mahasiswa.
- Kesiapan periode ketiga program mengalir ke gerbang pendaftaran mahasiswa.

### Fase 3: Pendaftaran & Pemilihan Program (Mahasiswa)
- Mahasiswa mengakses modul [`src/pages/PendaftaranProgram/PendaftaranProgram.tsx`](file:///d:/SPLK-FE/src/pages/PendaftaranProgram/PendaftaranProgram.tsx).
- **Aturan Bisnis Kunci:** Mahasiswa hanya dapat terdaftar pada **1 program aktif** (`status: 'Sedang Berlangsung'`). Pendaftaran ganda akan ditolak oleh sistem.
- **Exclusive Gateway Program SPLK:** Alur terbagi menjadi 3 jalur cabang sesuai pilihan mahasiswa:
  1. *Jalur Magang*
  2. *Jalur KKN*
  3. *Jalur Asistensi Mengajar*

### Fase 4: Penempatan, Ploting Pembimbing & Validasi Multi-Aktor
- **Jalur Magang:**
  - Mahasiswa memilih instansi mitra atau mengajukan tempat baru.
  - Alur berpindah ke **Lane PIC Magang**: PIC memverifikasi kelayakan mitra. Jika ditolak, mahasiswa diminta memilih ulang; jika disetujui, PIC menetapkan Dosen Pembimbing, Mentor Lapangan, dan Dosen Penguji.
  - Alur berpindah ke **Lane Operator Magang**: Operator memvalidasi kelengkapan kuartet (`status: 'Lengkap'`) dan mengunci data penempatan (*Lock Ploting*).
- **Jalur KKN:**
  - Alur berpindah ke **Lane Operator KKN**: Operator membuka halaman Detail Desa, melakukan pemetaan komposisi mahasiswa lintas fakultas/prodi, serta menetapkan Dosen Pembimbing Lapangan (DPL) dan Dosen Penguji Ujian Desa.
- **Jalur Asistensi Mengajar (AM):**
  - Alur berpindah ke **Lane Operator AM**: Operator mengalokasikan mahasiswa ke sekolah mitra dan melakukan *pairing* antara Dosen Pembimbing AM dan Guru Pamong Sekolah.

### Fase 5: Pelaksanaan Harian/Mingguan & Monitoring
- **Magang:** Mahasiswa mengisi Jurnal Harian kerja dan Logbook Mingguan. Alur menghubungkan logbook ke **Dosen Magang** untuk dievaluasi dan divalidasi (status: *Disetujui* atau *Catatan Revisi*).
- **KKN:** Mahasiswa mengisi Jurnal Harian desa dan mempublikasikan artikel kegiatan pada Blog Kelompok KKN. Alur menghubungkan artikel ke **Dosen KKN** untuk dipantau secara daring.
- **AM:** Mahasiswa mengisi Jurnal Harian pembelajaran di kelas dan merancang program kerja kolaboratif. Alur terhubung ke **Guru Pamong** (pemantauan fisik di kelas) dan ke **Dosen AM** (diskusi daring via modal diskusi dan pembagian tautan video conference).

### Fase 6: Supervisi Lapangan & Surat Perjalanan Dinas (SPD)
- **Dosen Magang:** Mengajukan SPD kunjungan visitasi mitra -> diverifikasi dan disetujui oleh **Operator Magang**.
- **Dosen KKN:** Mengunggah foto bukti kunjungan monev lapangan di posko/desa -> mengajukan SPD KKN -> disetujui oleh **Operator KKN**.
- **Dosen AM:** Membuat booking SPD kunjungan supervisi sekolah mitra -> disetujui oleh **Operator AM**.

### Fase 7: Pelaporan Akhir & Tagihan Luaran
Mahasiswa mengunggah berkas kewajiban akhir program:
- Mahasiswa Magang mengunggah Laporan Akhir Magang dan surat keterangan selesai magang dari industri.
- Mahasiswa KKN mengunggah Laporan Pelaksanaan Rencana Kerja Kelompok dan Laporan Individu.
- Mahasiswa AM mengunggah berkas tagihan (Modul Ajar/RPP, Media Pembelajaran, dan Laporan Refleksi Observasi).

### Fase 8: Penilaian Berbobot Multi-Pihak
- **Magang:**
  - Mentor Lapangan (Mitra) memberikan nilai kinerja praktis.
  - Dosen Pembimbing memberikan nilai proses bimbingan dan laporan akhir.
  - Dosen Penguji memberikan nilai presentasi pada sidang ujian magang.
  - Ketiga nilai dihimpun oleh Operator Magang.
- **KKN:**
  - Dosen Pembimbing mengisi **Penilaian Kelompok Bimbingan** langsung pada baris tabel mahasiswa (Format 15%, Isi 55%, Rapi 15%, Bahasa 15%, skor 20–100).
  - Dosen Penguji mengisi **Penilaian Kelompok Ujian** melalui Modal Ujian Desa (Sistematika 25%, Penguasaan 25%, Kebermanfaatan 25%, Respon 25%).
  - Rekapitulasi nilai akhir dihimpun oleh Operator KKN.
- **Asistensi Mengajar (AM):**
  - Guru Pamong mengisi nilai pamong (bobot 50%) setelah tagihan terverifikasi lengkap.
  - Dosen AM mengisi nilai dosen (bobot 50%).
  - Operator AM menjalankan sinkronisasi nilai akhir:
    $$\text{Nilai Akhir} = (\text{Nilai Guru Pamong} \times 0.5) + (\text{Nilai Dosen AM} \times 0.5)$$

### Fase 9: Rekapitulasi, Yudisium & Konversi SKS
- Masing-masing Operator Program memvalidasi tidak ada nilai yang kosong, mengunci nilai akhir, dan menerbitkan yudisium.
- Ketiga jalur bermuara kembali ke **Lane Mahasiswa**: Mahasiswa melihat nilai akhir, umpan balik pembimbing, dan konversi pengakuan SKS akademik pada dashboard masing-masing.
- **End Event:** Mahasiswa dinyatakan sukses menyelesaikan program MBKM/SPLK Undiksha.

---

## 5. Cara Membuka & Mengedit File BPMN Terintegrasi

File [`bpmn-splk-end-to-end.bpmn`](../diagrams/bpmn-splk-end-to-end.bpmn) mematuhi spesifikasi standar BPMN 2.0 (OMG Standard). Dapat dibuka dan diedit menggunakan:

1. **Camunda Modeler (Rekomendasi Utama Desktop):**
   - Download dan buka [Camunda Modeler](https://camunda.com/download/modeler/).
   - Pilih `File > Open File...` lalu pilih `bpmn-splk-end-to-end.bpmn`.
   - Seluruh 10 lane dan sequence flows akan tampil dengan visual layout yang rapi dan dapat diedit.
2. **bpmn.io / demo.bpmn.io (Akses Cepat di Web Browser):**
   - Kunjungi [demo.bpmn.io](https://demo.bpmn.io/).
   - Tarik (*drag-and-drop*) file `bpmn-splk-end-to-end.bpmn` langsung ke kanvas browser.
   - Kanvas dapat di-*zoom in/out* dan di-*pan* untuk menelusuri detail setiap fase.
3. **Bizagi Process Modeler:**
   - Impor file via menu `Import > BPMN 2.0 XML`.

---

## 6. Catatan Khusus Perbaikan Tata Letak (Layout) & Penelusuran Garis Penghubung

Berdasarkan tinjauan visual dan evaluasi geometri kanvas diagram BPMN, telah dilakukan penyempurnaan menyeluruh pada tata letak tanpa mengubah satu pun proses bisnis:

### A. Penelusuran & Resolusi Garis Terhalang Sebelum Lane Operator Magang
- **Identifikasi Garis:**
  - **ID Alur:** `F_Adm_OpM`
  - **Label Teks:** `"Sinkronisasi Operator Magang"`
  - **Titik Asal (Source):** `Task_Adm_Users` (*Kelola Master Data User, Prodi & Fakultas*) pada **Lane Admin SPLK**
  - **Titik Tujuan (Target):** `Task_OpM_Periode` (*Setup Periode & Jadwal Magang*) pada **Lane Operator Magang**
  - **Jenis Alur:** `bpmn:sequenceFlow` (Alur sekuensial inisiasi setup operasional magang setelah master data siap).
- **Akar Masalah Sebelumnya:**
  Pada tata letak awal, garis penghubung dari Admin ke Operator Magang turun berdekatan dengan jalur Operator KKN dan Operator AM. Kotak badge teks `"Sinkronisasi Operator Magang"` yang berukuran lebar (~198px) diletakkan tepat di atas segmen akhir horizontal pendek (70px), sehingga badge tersebut menutupi garis vertikal drop, menabrak batas kotak `Task_OpM_Periode`, dan mengaburkan segmen garis serta panah penunjuk arah.
- **Solusi Geometri & Perbaikan:**
  1. **Koridor Vertikal Terpisah:** Jalur drop untuk ketiga operator dipisahkan dengan koridor independen:
     - Operator AM: Drop di $X = 710$ ($Y: 185 \to 587$)
     - Operator KKN: Drop di $X = 750$ ($Y: 170 \to 447$)
     - Operator Magang: Drop di $X = 790$ ($Y: 155 \to 307$)
  2. **Relokasi Badge Bebas Tabrakan:** Label `"Sinkronisasi Operator Magang"` diformat menjadi dua baris rapi dan diposisikan di $X = 820, Y = 252$, yaitu di area terbuka di atas `Task_OpM_Periode` (yang berada pada $Y: 275 \dots 340$) dan di atas garis horizontal ($Y = 307$).
  3. **Hasil Visual:** Seluruh alur garis dari titik asal Admin hingga ujung panah yang masuk ke `Task_OpM_Periode` kini **100% terlihat jelas, tidak terhalang teks, tidak tertutup simbol, dan tidak bertumpukan dengan elemen lain**.

### B. Eliminasi 100% Tabrakan Teks (Label Collisions)
- Dilakukan verifikasi algoritmik otomatis terhadap seluruh **45 label alur** terhadap **51 simbol BPMN (Task, Gateway, Event)** dan antar-label.
- Hasil pengujian: **0 shape collisions** dan **0 label collisions**.
- Seluruh teks label dan badge menggunakan tipografi bersih, kontras tinggi, dan padding yang cukup.

### C. Integritas Sistem & Kode Sumber
- **Proses Bisnis 100% Utuh:** Seluruh 10 aktor/role, 51 simpul proses bisnis, dan 48 sequence flow tetap dipertahankan sesuai alur implementasi kode program.
- **Folder `src/` Tidak Disentuh:** Seluruh kode aplikasi di `src/` berstatus *read-only* dan tidak mengalami modifikasi apa pun.

