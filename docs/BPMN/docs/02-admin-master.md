# Dokumentasi BPMN: Master Data Administrator Lifecycle

## 1. Ringkasan Proses
Proses Master Data Administrator mencakup siklus pengelolaan data fundamental institusi pendidikan tinggi (Fakultas, Jurusan, Program Studi) serta manajemen akun pengguna seluruh sivitas akademika (Mahasiswa, Dosen, Pendamping Lapangan, dan Operator Program).

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Akademik:**
  - [`src/pages/AdminMaster/Akademik/Fakultas.tsx`](file:///d:/SPLK-FE/src/pages/AdminMaster/Akademik/Fakultas.tsx)
  - [`src/pages/AdminMaster/Akademik/Jurusan.tsx`](file:///d:/SPLK-FE/src/pages/AdminMaster/Akademik/Jurusan.tsx)
  - [`src/pages/AdminMaster/Akademik/Prodi.tsx`](file:///d:/SPLK-FE/src/pages/AdminMaster/Akademik/Prodi.tsx)
- **Pengguna:**
  - [`src/pages/AdminMaster/Mahasiswa/MasterMahasiswa.tsx`](file:///d:/SPLK-FE/src/pages/AdminMaster/Mahasiswa/MasterMahasiswa.tsx)
  - [`src/pages/AdminMaster/Dosen/MasterDosen.tsx`](file:///d:/SPLK-FE/src/pages/AdminMaster/Dosen/MasterDosen.tsx)
  - [`src/pages/AdminMaster/Pendamping/MasterPendamping.tsx`](file:///d:/SPLK-FE/src/pages/AdminMaster/Pendamping/MasterPendamping.tsx)
  - [`src/pages/AdminMaster/Operator/MasterOperator.tsx`](file:///d:/SPLK-FE/src/pages/AdminMaster/Operator/MasterOperator.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-admin-master.bpmn`](../diagrams/bpmn-admin-master.bpmn)
- **Visual Preview (SVG):**

![Admin Master Data Preview](../diagrams/bpmn-admin-master.svg)

---

## 4. Alur Proses Detail
1. **Start Event:** Admin membuka panel administrator setelah lolos autentikasi.
2. **User Task - Pilih Kategori Master:**
   Admin memilih kategori menu melalui sidebar:
   - Kategori Master Akademik.
   - Kategori Master Pengguna.
3. **Sub-Alur Master Akademik:**
   - **Kelola Fakultas:** Tambah data fakultas baru (Kode, Nama Fakultas, Dekan), edit informasi, hapus data dengan proteksi referensi, search & pagination.
   - **Kelola Jurusan:** Konfigurasi struktur jurusan di bawah naungan fakultas terpilih.
   - **Kelola Program Studi (Prodi):** Penentuan jenjang (D3, S1), gelar, kode prodi, dan relasi ke jurusan.
4. **Sub-Alur Master Pengguna:**
   - **Kelola Data Mahasiswa:** Dukungan import file Excel/CSV secara massal, penambahan manual (NIM, Nama, Prodi, Angkatan, No Telp), reset password mahasiswa, filter prodi, dan export data.
   - **Kelola Data Dosen:** Registrasi NIP/NIDN, nama lengkap dengan gelar, fakultas penugasan, dan status keaktifan mengajar.
   - **Kelola Data Pendamping:** Pendaftaran mentor lapangan (mitra industri) dan guru pamong (sekolah mitra) yang mendampingi mahasiswa.
   - **Kelola Data Operator:** Pembuatan kredensial akun operator pelaksana per program (Operator Magang, Operator KKN, Operator AM).
5. **Service Task - Sinkronisasi State:**
   Seluruh mutasi data tersinkronisasi ke state lokal dan tabel database referensi.
6. **End Event:** Master data terbarui dan siap dikonsumsi oleh seluruh program MBKM/SPLK.
