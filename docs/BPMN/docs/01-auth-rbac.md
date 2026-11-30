# Dokumentasi BPMN: Authentication & Role-Based Access Control (RBAC)

## 1. Ringkasan Proses
Proses Autentikasi dan Kontrol Akses Berbasis Peran (RBAC) pada Sistem Pembelajaran Luar Kampus (SPLK) mengatur verifikasi identitas pengguna saat login dan merutekan navigasi pengguna ke dashboard khusus sesuai hak akses yang dimiliki.

## 2. File Sumber di Codebase (Implementasi Nyata)
- **Halaman Login:** [`src/pages/Login/Login.tsx`](file:///d:/SPLK-FE/src/pages/Login/Login.tsx)
- **Routing & Role Guard:** [`src/App.tsx`](file:///d:/SPLK-FE/src/App.tsx)
- **Pintu Masuk Mahasiswa:** [`src/pages/PendaftaranProgram/PendaftaranProgram.tsx`](file:///d:/SPLK-FE/src/pages/PendaftaranProgram/PendaftaranProgram.tsx)

## 3. Diagram BPMN Visual & Model XML
- **BPMN 2.0 XML:** [`../diagrams/bpmn-auth-rbac.bpmn`](../diagrams/bpmn-auth-rbac.bpmn)
- **Visual Preview (SVG):**

![Authentication & RBAC Preview](../diagrams/bpmn-auth-rbac.svg)

---

## 4. Aktor & Entitas Terlibat
| Aktor | Deskripsi Peran | Target Default URL |
|---|---|---|
| **Admin** | Administrator Master Data Sistem | `/admin/master-data/mahasiswa` |
| **Operator** | Operator Pengelola Program (Magang / KKN / Asistensi Mengajar) | `/operator/magang/dashboard`, `/operator/kkn/dashboard`, `/operator/am/dashboard` |
| **Mahasiswa** | Peserta Program Luar Kampus | `/pendaftaran-program` |
| **Dosen** | Dosen Pembimbing & Penguji (Magang / KKN / Asistensi Mengajar) | `/magang/dosen/dashboard`, `/kkn/dosen/dashboard`, `/am/dosen/dashboard` |
| **Guru Pamong** | Guru Pembimbing Lapangan di Sekolah Mitra (Asistensi Mengajar) | `/am/guru/dashboard` |
| **PIC Magang / Kejur** | Penanggung Jawab Magang Program Studi / Ketua Jurusan | `/magang/pic/dashboard` |

---

## 5. Rincian Alur Aktivitas (Step-by-Step)
1. **Start Event - Pengguna Mengakses `/login`:**
   Pengguna membuka aplikasi dan sistem menampilkan antarmuka login dengan field input nama pengguna, kata sandi, dan input kode captcha pengaman.
2. **User Task - Input Kredensial:**
   Pengguna mengisi Username dan Password. Pada file `Login.tsx`, terdapat tombol pintas pengisian cepat (quick fill) untuk setiap peran untuk keperluan simulasi frontend.
3. **Service Task - Verifikasi Kredensial:**
   Sistem mengevaluasi kredensial terhadap daftar akun yang didaftarkan pada mock authentication mapping:
   - `admin` -> role: `admin`
   - `operator-magang` / `operator-kkn` / `operator-am` -> role: `operator`
   - `mahasiswa` -> role: `mahasiswa`
   - `dosen` / `dosen_kkn` / `dosen_am` -> role: `dosen` / role spesifik
   - `guru_am` -> role: `guru_am`
   - `pic_magang` -> role: `pic_magang`
4. **Exclusive Gateway - Kredensial Valid?:**
   - **Tidak Valid:** Sistem menampilkan peringatan kesalahan *"Kredensial tidak valid"* dan pengguna diarahkan kembali ke form login.
   - **Valid:** Sistem menyimpan token dan state peran ke `localStorage` / context aplikasi, lalu melanjutkan ke penentuan rute.
5. **Exclusive Gateway - Percabangan Berdasarkan Peran (Role Routing):**
   - **Admin:** Navigasi ke Master Data Mahasiswa.
   - **Operator:** Navigasi ke modul program yang dipilih (Magang/KKN/AM).
   - **Mahasiswa:** Navigasi ke Pendaftaran Program; jika sudah terdaftar dan berstatus aktif, dapat langsung masuk ke dashboard program terkait.
   - **Dosen:** Navigasi ke dashboard program dosen terkait (Dosen Magang, Dosen KKN, atau Dosen AM).
   - **Guru Pamong:** Navigasi ke dashboard Guru Pamong AM.
   - **PIC Magang:** Navigasi ke dashboard PIC Magang / Kejur.
6. **End Event:**
   Sesi kerja pengguna aktif dengan akses terbatas pada menu sidebar dan route guard yang sesuai.
