# Dokumentasi Model Proses Bisnis (BPMN 2.0) SPLK Undiksha

Repositori dokumentasi **Business Process Model and Notation (BPMN 2.0)** untuk **Sistem Pembelajaran Luar Kampus (SPLK)** Undiksha. Seluruh diagram dan dokumentasi ini dirancang berdasarkan **analisis implementasi coding nyata** pada repository frontend (`SPLK-FE`), mencakup seluruh antarmuka, routing, state formulir, validasi, dan relasi peran yang telah terimplementasi.

---

## 🌟 DIAGRAM UTAMA TERINTEGRASI (MASTER DELIVERABLE)

Hasil utama sistem SPLK dimodelkan dalam **SATU KESATUAN DIAGRAM BESAR** yang menggabungkan seluruh role dan seluruh alur proses bisnis dari awal hingga akhir (*end-to-end*):

| Artefak Utama | Format File | Deskripsi / Tautan |
|---|:---:|---|
| **Model BPMN 2.0 XML** | `.bpmn` | [`diagrams/bpmn-splk-end-to-end.bpmn`](diagrams/bpmn-splk-end-to-end.bpmn) — *Dapat dibuka di Camunda Modeler, bpmn.io, Bizagi* |
| **Pratinjau Visual (SVG)** | `.svg` | [`diagrams/bpmn-splk-end-to-end.svg`](diagrams/bpmn-splk-end-to-end.svg) — *Format vektor tajam resolusi tinggi* |
| **Dokumentasi Lengkap** | `.md` | [`docs/bpmn-splk-end-to-end.md`](docs/bpmn-splk-end-to-end.md) — *Penjelasan naratif 9 fase progresif & kode sumber* |

### Pratinjau Visual Diagram Utama:
![SPLK End-to-End Business Process Model](diagrams/bpmn-splk-end-to-end.svg)

---

## 1. Matriks 10 Swimlane & Pemetaan Role dalam Diagram Utama

Diagram utama mengelompokkan 10 role dalam satu kanvas Collaboration Pool (*Sistem Pembelajaran Luar Kampus Undiksha*) dengan alur berkesinambungan lintas lane:

| No | Nama Swimlane / Role | Deskripsi Tanggung Jawab Utama | File Sumber Implementasi Nyata |
|:---:|---|---|---|
| **1** | **Admin Master Data** | Inisialisasi struktur akademik (Fakultas, Jurusan, Prodi) & akun pengguna (Mahasiswa, Dosen, Pendamping, Operator) | [`src/pages/AdminMaster/*`](file:///d:/SPLK-FE/src/pages/AdminMaster/) |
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

## 2. Rantai Nilai Alur Terintegrasi (9 Fase Utama)

```
[Fase 1: Inisialisasi Master Data] (Admin)
      │
      ▼
[Fase 2: Konfigurasi Periode & Katalog Mitra/Sekolah/Desa] (Operator Magang, KKN, AM)
      │
      ▼
[Fase 3: Pendaftaran Program oleh Mahasiswa] (Mahasiswa - 1 Program Aktif)
      │
      ├─── [Jalur Magang] ───────────────► [Fase 4A: Ploting PIC, Operator Magang & Mitra]
      ├─── [Jalur KKN] ──────────────────► [Fase 4B: Detail Desa & Pemetaan Prodi oleh Operator KKN]
      └─── [Jalur Asistensi Mengajar] ────► [Fase 4C: Pemetaan Sekolah & Pairing Pamong oleh Operator AM]
      │
      ▼
[Fase 5: Pelaksanaan Harian/Mingguan, Jurnal & Logbook] (Mahasiswa, Dosen Magang/KKN/AM, Guru Pamong)
      │
      ▼
[Fase 6: Supervisi Lapangan & Surat Perjalanan Dinas (SPD)] (Dosen Pengaju, Operator Approver)
      │
      ▼
[Fase 7: Pelaporan Akhir & Pemenuhan Tagihan Luaran] (Mahasiswa)
      │
      ▼
[Fase 8: Penilaian Multi-Pihak Berbobot] (Mitra Lapangan, Guru Pamong, Dosen Pembimbing, Dosen Penguji)
      │
      ▼
[Fase 9: Rekapitulasi Nilai Akhir, Yudisium & Konversi SKS] (Operator Program -> Mahasiswa)
```

---

## 3. Diagram Per Role (Dokumentasi Pendukung)

Diagram modular per role tetap disimpan sebagai referensi pendukung bagi pengembang yang ingin meninjau spesifikasi mikro masing-masing peran:

| No | Modul / Proses | Diagram BPMN 2.0 XML | Pratinjau Visual (SVG) | Dokumentasi Lengkap |
|---|---|---|---|---|
| 01 | **Autentikasi & RBAC** | [bpmn-auth-rbac.bpmn](diagrams/bpmn-auth-rbac.bpmn) | [Preview SVG](diagrams/bpmn-auth-rbac.svg) | [01-auth-rbac.md](docs/01-auth-rbac.md) |
| 02 | **Master Data Administrator** | [bpmn-admin-master.bpmn](diagrams/bpmn-admin-master.bpmn) | [Preview SVG](diagrams/bpmn-admin-master.svg) | [02-admin-master.md](docs/02-admin-master.md) |
| 03 | **Operator Magang** | [bpmn-operator-magang.bpmn](diagrams/bpmn-operator-magang.bpmn) | [Preview SVG](diagrams/bpmn-operator-magang.svg) | [03-operator-magang.md](docs/03-operator-magang.md) |
| 04 | **Operator KKN** | [bpmn-operator-kkn.bpmn](diagrams/bpmn-operator-kkn.bpmn) | [Preview SVG](diagrams/bpmn-operator-kkn.svg) | [04-operator-kkn.md](docs/04-operator-kkn.md) |
| 05 | **Operator Asistensi Mengajar (AM)** | [bpmn-operator-am.bpmn](diagrams/bpmn-operator-am.bpmn) | [Preview SVG](diagrams/bpmn-operator-am.svg) | [05-operator-am.md](docs/05-operator-am.md) |
| 06 | **Mahasiswa Lifecycle** | [bpmn-mahasiswa-lifecycle.bpmn](diagrams/bpmn-mahasiswa-lifecycle.bpmn) | [Preview SVG](diagrams/bpmn-mahasiswa-lifecycle.svg) | [06-mahasiswa-lifecycle.md](docs/06-mahasiswa-lifecycle.md) |
| 07 | **Dosen Magang** | [bpmn-dosen-magang.bpmn](diagrams/bpmn-dosen-magang.bpmn) | [Preview SVG](diagrams/bpmn-dosen-magang.svg) | [07-dosen-magang.md](docs/07-dosen-magang.md) |
| 08 | **PIC Magang / Kejur** | [bpmn-pic-magang.bpmn](diagrams/bpmn-pic-magang.bpmn) | [Preview SVG](diagrams/bpmn-pic-magang.svg) | [08-pic-magang.md](docs/08-pic-magang.md) |
| 09 | **Dosen KKN** | [bpmn-dosen-kkn.bpmn](diagrams/bpmn-dosen-kkn.bpmn) | [Preview SVG](diagrams/bpmn-dosen-kkn.svg) | [09-dosen-kkn.md](docs/09-dosen-kkn.md) |
| 10 | **Dosen Asistensi Mengajar (AM)** | [bpmn-dosen-am.bpmn](diagrams/bpmn-dosen-am.bpmn) | [Preview SVG](diagrams/bpmn-dosen-am.svg) | [10-dosen-am.md](docs/10-dosen-am.md) |
| 11 | **Guru Pamong AM** | [bpmn-guru-am.bpmn](diagrams/bpmn-guru-am.bpmn) | [Preview SVG](diagrams/bpmn-guru-am.svg) | [11-guru-am.md](docs/11-guru-am.md) |
| 12 | **Kolaborasi Lintas Peran (Pool)** | [bpmn-crossrole-collaboration.bpmn](diagrams/bpmn-crossrole-collaboration.bpmn) | [Preview SVG](diagrams/bpmn-crossrole-collaboration.svg) | [12-crossrole-collaboration.md](docs/12-crossrole-collaboration.md) |

---

## 4. Kompatibilitas Tools Pemodelan BPMN 2.0
File `bpmn-splk-end-to-end.bpmn` disusun menggunakan skema standar **BPMN 2.0 XML** lengkap dengan metadata visual layout (`bpmndi:BPMNDiagram`, `bpmndi:BPMNPlane`, `bpmndi:BPMNShape`, `bpmndi:BPMNEdge`, `dc:Bounds`, `di:waypoint`). File ini dapat dibuka dan diedit secara native tanpa error pada:
1. **[Camunda Modeler](https://camunda.com/download/modeler/)** (Desktop)
2. **[bpmn.io / demo.bpmn.io](https://demo.bpmn.io/)** (Web Browser)
3. **Bizagi Process Modeler**
4. **Signavio Process Manager**

---

## 5. Batasan Implementasi & Integritas Kode
- Seluruh file kode sumber pada `src/` **tidak mengalami perubahan apa pun** (*read-only* dipatuhi penuh).
- Diagram ini menggambarkan alur antarmuka frontend, validasi formulir, state lokal (`useState`), cache browser (`sessionStorage`), dan kalkulasi nilai yang benar-benar ada di codebase `SPLK-FE`.
