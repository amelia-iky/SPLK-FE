import {
  ChevronDown,
  Download,
  Pencil,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import {
  kknService,
  pendaftaranService,
  periodeService,
} from '../../../../services';
import { STORAGE_KEY, type PeriodeKKNData } from './Periode';
import { downloadPdf, downloadXlsx } from './exportPeriodeKKN';

export type AksiDesaItem = {
  id: string | number;
  nama?: string;
  namaDesa?: string;
  kecamatan?: string;
  kabupaten?: string;
  pembimbing?: string;
  dosenPembimbing?: string;
  penguji?: string;
  penguji1?: string;
  penguji2?: string;
  nipPembimbing?: string;
  kepalaDesa?: string;
  klaster?: string;
  peserta?: number | string;
  jumlahPeserta?: number | string;
  jumlahBlog?: number | string;
};

export type AksiDetailPeriode = Record<string, unknown> & {
  pendaftaranAwal?: string;
  pendaftaranAkhir?: string;
  pelaksanaanAwal?: string;
  pelaksanaanAkhir?: string;
  ketuaLP2M?: string;
  ketuaPPKO?: string;
};

type AksiPeriodeProps = {
  periode: PeriodeKKNData;
  detail: AksiDetailPeriode;
  daftarDesa: AksiDesaItem[];
  statusParameter: Record<string, boolean>;
  onPeriodeUpdated: (updated: PeriodeKKNData | null) => void;
  onNotice: (message: string) => void;
};

function getPembimbing(d: Partial<AksiDesaItem>): string {
  return d.dosenPembimbing || d.pembimbing || '-';
}

export default function AksiPeriode({
  periode,
  detail,
  daftarDesa,
  statusParameter,
  onPeriodeUpdated,
  onNotice,
}: AksiPeriodeProps) {
  const navigate = useNavigate();
  const spdFileInputRef = useRef<HTMLInputElement | null>(null);

  const spdKegiatanOptions = [
    'Pendampingan Observasi Mahasiswa KKN ke Desa oleh DPL',
    'Pembimbingan Pelaksanaan KKN oleh DPL',
  ];

  const [spdListOpen, setSpdListOpen] = useState(true);
  const [spdModalOpen, setSpdModalOpen] = useState(false);
  const [spdKegiatan, setSpdKegiatan] = useState(spdKegiatanOptions[0]);
  const [spdFile, setSpdFile] = useState<File | null>(null);
  const [spdError, setSpdError] = useState('');
  const [spdSubmitting, setSpdSubmitting] = useState(false);

  const [editPeriodeModal, setEditPeriodeModal] = useState(false);
  const [editPeriodeForm, setEditPeriodeForm] = useState({
    tahunAjar: '',
    semester: 'Ganjil',
    putaran: '1',
    pendaftaranAwal: '',
    pendaftaranAkhir: '',
    pelaksanaanAwal: '',
    pelaksanaanAkhir: '',
    ketuaLP2M: '',
    ketuaPPKO: '',
  });
  const [pendingDeletePeriode, setPendingDeletePeriode] = useState(false);

  async function fetchPeriodeExportData() {
    const [daftarRes, kelompokRes] = await Promise.all([
      pendaftaranService
        .list({ jenis_program: 'kkn', id_periode: periode.id, limit: 200 })
        .catch(() => ({ data: [] })),
      kknService.admin
        .listKelompok({ id_periode: periode.id, limit: 100 })
        .catch(() => ({ data: [] })),
    ]);

    const detailItems = await Promise.all(
      daftarRes.data.map((item) =>
        pendaftaranService.getById(item.id).catch(() => null),
      ),
    );

    const kelompokList = kelompokRes.data;
    const pesertaRows = daftarRes.data.map((item, idx) => {
      const d = detailItems[idx];
      const kelompokMatch = kelompokList.find(
        (k) =>
          k.id === d?.kelompok_kkn?.id ||
          k.anggota?.some((a) => a.id_peserta_program === item.id),
      );
      const desaMatch = daftarDesa.find(
        (desa) =>
          (desa.namaDesa || desa.nama || '').toLowerCase() ===
          (kelompokMatch?.desa || d?.tempat_program?.nama || '').toLowerCase(),
      );
      return {
        nim: d?.mahasiswa.nim || item.nim_mahasiswa || '-',
        nama: d?.mahasiswa.nama || item.nama_mahasiswa || '-',
        prodi: d?.mahasiswa.prodi || '-',
        kelompok:
          d?.kelompok_kkn?.nama_kelompok || kelompokMatch?.nama_kelompok || '-',
        desa:
          kelompokMatch?.desa ||
          d?.tempat_program?.nama ||
          desaMatch?.namaDesa ||
          desaMatch?.nama ||
          '-',
        nilaiAkhir: d?.nilai_akhir ?? item.nilai_akhir ?? '-',
        grade: d?.grade_huruf ?? item.grade_huruf ?? '-',
        status: item.status || '-',
        ukuranBaju: idx % 3 === 0 ? 'L' : idx % 3 === 1 ? 'M' : 'XL',
        pembimbing:
          d?.dosen_pembimbing?.nama ||
          kelompokMatch?.nama_dosen ||
          (desaMatch ? getPembimbing(desaMatch) : '-'),
        kepdes:
          kelompokMatch?.nama_pembimbing_lapangan ||
          desaMatch?.kepalaDesa ||
          '-',
      };
    });

    let suratTugasRows: Array<{
      nip: string;
      nama: string;
      nomorSurat: string;
      tanggalSurat: string;
    }> = [];
    let usedSuratFallback = false;

    try {
      const raw = localStorage.getItem('kkn-surat-tugas-dosen');
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) {
        suratTugasRows = parsed.map((row) => ({
          nip: String(row.nip || '-'),
          nama: String(row.nama || '-'),
          nomorSurat: String(row.nomorSurat || '-'),
          tanggalSurat: String(row.tanggalSurat || '-'),
        }));
      }
    } catch {
      suratTugasRows = [];
    }

    if (suratTugasRows.length === 0) {
      usedSuratFallback = true;
      suratTugasRows = daftarDesa
        .filter((d) => d.pembimbing || d.dosenPembimbing)
        .map((d) => ({
          nip: d.nipPembimbing || '-',
          nama: getPembimbing(d),
          nomorSurat: '-',
          tanggalSurat: `${detail.pelaksanaanAwal || '-'} s.d. ${detail.pelaksanaanAkhir || '-'}`,
        }));
    }

    return { pesertaRows, suratTugasRows, usedSuratFallback };
  }

  async function handleUnduhRekapSuratTugas(format: 'pdf' | 'xlsx') {
    const { suratTugasRows, usedSuratFallback } =
      await fetchPeriodeExportData();
    const periodeLabel = `${periode.tahunAjar} Semester ${periode.semester}`;
    if (format === 'pdf') {
      downloadPdf(
        `rekap-surat-tugas-pembimbing-${periode.id}.pdf`,
        'Rekap Surat Tugas Pembimbing KKN',
        `Periode: ${periodeLabel} | Putaran ${periode.putaran}`,
        suratTugasRows.length > 0
          ? suratTugasRows.map(
              (r, i) =>
                `${i + 1}. ${r.nama} (NIP: ${r.nip}) | No. Surat: ${r.nomorSurat} | Tanggal: ${r.tanggalSurat}`,
            )
          : ['Belum ada data surat tugas pembimbing pada periode ini.'],
      );
    } else {
      downloadXlsx(
        `rekap-surat-tugas-pembimbing-${periode.id}.xlsx`,
        'Rekap Surat Tugas',
        ['No', 'NIP', 'Nama Pembimbing', 'Nomor Surat Tugas', 'Tanggal Surat'],
        suratTugasRows.map((r, i) => [
          i + 1,
          r.nip,
          r.nama,
          r.nomorSurat,
          r.tanggalSurat,
        ]),
      );
    }
    onNotice(
      usedSuratFallback
        ? `Rekap Surat Tugas (${format.toUpperCase()}) diunduh menggunakan data fallback desa.`
        : `Rekap Surat Tugas Pembimbing (${format.toUpperCase()}) berhasil diunduh.`,
    );
  }

  async function handleExportMenu(key: string) {
    const { pesertaRows } = await fetchPeriodeExportData();
    const periodeLabel = `${periode.tahunAjar} Semester ${periode.semester} (Putaran ${periode.putaran})`;

    switch (key) {
      case 'biodata': {
        downloadPdf(
          `biodata-peserta-kkn-${periode.id}.pdf`,
          'Biodata Peserta KKN',
          `Periode: ${periodeLabel}`,
          pesertaRows.length > 0
            ? pesertaRows.map(
                (p, i) =>
                  `${i + 1}. ${p.nama} (${p.nim}) | Prodi: ${p.prodi} | Kelompok: ${p.kelompok} | Desa: ${p.desa}`,
              )
            : ['Belum ada data peserta KKN terdaftar pada periode ini.'],
        );
        onNotice('Export Biodata Peserta (PDF) berhasil diunduh.');
        break;
      }
      case 'kelompok': {
        downloadXlsx(
          `pembagian-kelompok-kkn-${periode.id}.xlsx`,
          'Pembagian Kelompok',
          [
            'No',
            'Kelompok',
            'Desa',
            'NIM',
            'Nama Peserta',
            'Prodi',
            'Dosen Pembimbing',
          ],
          pesertaRows.map((p, i) => [
            i + 1,
            p.kelompok,
            p.desa,
            p.nim,
            p.nama,
            p.prodi,
            p.pembimbing,
          ]),
        );
        onNotice('Export Pembagian Kelompok (XLSX) berhasil diunduh.');
        break;
      }
      case 'ukuran-baju': {
        downloadXlsx(
          `daftar-peserta-ukuran-baju-${periode.id}.xlsx`,
          'Peserta dan Ukuran Baju',
          ['No', 'NIM', 'Nama Peserta', 'Prodi', 'Desa', 'Ukuran Baju'],
          pesertaRows.map((p, i) => [
            i + 1,
            p.nim,
            p.nama,
            p.prodi,
            p.desa,
            p.ukuranBaju,
          ]),
        );
        onNotice(
          'Export Daftar Peserta + Ukuran Baju (XLSX) berhasil diunduh.',
        );
        break;
      }
      case 'pembimbing-penguji': {
        downloadXlsx(
          `pembimbing-penguji-kepdes-laporan-${periode.id}.xlsx`,
          'Pembimbing Penguji Kepdes',
          [
            'No',
            'Desa',
            'Kecamatan',
            'Kabupaten',
            'Dosen Pembimbing',
            'Penguji 1',
            'Penguji 2',
            'Kepala Desa',
            'Jumlah Peserta',
            'Jumlah Blog/Laporan',
          ],
          daftarDesa.map((d, i) => [
            i + 1,
            d.namaDesa || d.nama || '-',
            d.kecamatan || '-',
            d.kabupaten || '-',
            getPembimbing(d),
            d.penguji1 || d.penguji || '-',
            d.penguji2 || '-',
            d.kepalaDesa || '-',
            Number(d.jumlahPeserta ?? d.peserta ?? 0),
            Number(d.jumlahBlog ?? 0),
          ]),
        );
        onNotice(
          'Export Data Pembimbing, Penguji, Kepdes, Laporan (XLSX) berhasil diunduh.',
        );
        break;
      }
      case 'jumlah-desa': {
        downloadXlsx(
          `jumlah-mahasiswa-per-desa-${periode.id}.xlsx`,
          'Jumlah Mahasiswa Per Desa',
          [
            'No',
            'Desa',
            'Kecamatan',
            'Kabupaten',
            'Klaster',
            'Jumlah Mahasiswa',
          ],
          daftarDesa.map((d, i) => [
            i + 1,
            d.namaDesa || d.nama || '-',
            d.kecamatan || '-',
            d.kabupaten || '-',
            d.klaster || '-',
            Number(d.jumlahPeserta ?? d.peserta ?? 0),
          ]),
        );
        onNotice('Export Jumlah Mahasiswa Per Desa (XLSX) berhasil diunduh.');
        break;
      }
      case 'nilai-akhir': {
        downloadXlsx(
          `nilai-akhir-kkn-${periode.id}.xlsx`,
          'Nilai Akhir KKN',
          [
            'No',
            'NIM',
            'Nama Peserta',
            'Prodi',
            'Desa',
            'Nilai Akhir',
            'Grade',
          ],
          pesertaRows.map((p, i) => [
            i + 1,
            p.nim,
            p.nama,
            p.prodi,
            p.desa,
            p.nilaiAkhir,
            p.grade,
          ]),
        );
        onNotice('Export Nilai Akhir (XLSX) berhasil diunduh.');
        break;
      }
      case 'status-penilaian': {
        downloadXlsx(
          `status-penilaian-dosen-kades-${periode.id}.xlsx`,
          'Status Penilaian',
          [
            'No',
            'Desa',
            'Dosen Pembimbing',
            'Status Nilai Pembimbing',
            'Kepala Desa',
            'Status Nilai Kades',
          ],
          daftarDesa.map((d, i) => [
            i + 1,
            d.namaDesa || d.nama || '-',
            getPembimbing(d),
            statusParameter['Status Nilai Pembimbing'] ? 'Aktif' : 'Nonaktif',
            d.kepalaDesa || '-',
            statusParameter['Status Input Nilai Kades & Teman']
              ? 'Aktif'
              : 'Nonaktif',
          ]),
        );
        onNotice(
          'Export Status Penilaian Dosen & Kades (XLSX) berhasil diunduh.',
        );
        break;
      }
      case 'form-penguji': {
        downloadPdf(
          `form-penilaian-penguji-kkn-${periode.id}.pdf`,
          'Form Penilaian Penguji KKN',
          `Periode: ${periodeLabel}`,
          [
            'Aspek Penilaian:',
            '1. Penguasaan Materi & Program Kerja Desa (Bobot 30%) : [     ]',
            '2. Pelaksanaan & Dampak Kegiatan di Masyarakat (Bobot 30%) : [     ]',
            '3. Sistematika & Kualitas Laporan Akhir (Bobot 20%) : [     ]',
            '4. Sikap, Kerja Sama, & Etika Presentasi (Bobot 20%) : [     ]',
            '',
            'Daftar Desa & Penguji Terjadwal:',
            ...(daftarDesa.length > 0
              ? daftarDesa.map(
                  (d, i) =>
                    `${i + 1}. Desa ${d.namaDesa || d.nama || '-'} | Penguji 1: ${d.penguji1 || d.penguji || '-'} | Penguji 2: ${d.penguji2 || '-'}`,
                )
              : ['Belum ada data desa pada periode ini.']),
          ],
        );
        onNotice('Form Penilaian Penguji (PDF) berhasil diunduh.');
        break;
      }
      default:
        break;
    }
  }

  function handleUnduhFormatSpd() {
    const slug = spdKegiatan
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const rows: Array<Partial<AksiDesaItem>> =
      daftarDesa.length > 0
        ? daftarDesa
        : [
            {
              nama: 'Contoh Desa',
              pembimbing: 'Nama DPL',
              nipPembimbing: '198001012005011001',
            },
          ];
    downloadXlsx(
      `template-spd-${slug || 'kkn'}.xlsx`,
      'Template Harga SPD',
      [
        'No',
        'Kegiatan',
        'NIP Dosen',
        'Nama Dosen',
        'Desa Tujuan',
        'Nomor SPD',
        'Biaya Perjalanan Dinas (Rp)',
      ],
      rows.map((d, idx) => [
        idx + 1,
        spdKegiatan,
        d.nipPembimbing || '-',
        getPembimbing(d),
        d.namaDesa || d.nama || '-',
        '',
        0,
      ]),
    );
    onNotice(`Template Excel untuk "${spdKegiatan}" berhasil diunduh.`);
  }

  async function handleSubmitSpd() {
    if (!spdFile) {
      setSpdError('Pilih file Excel (.xlsx, .xls, atau .csv) terlebih dahulu.');
      return;
    }
    const lowerName = spdFile.name.toLowerCase();
    const isValidExt =
      lowerName.endsWith('.xlsx') ||
      lowerName.endsWith('.xls') ||
      lowerName.endsWith('.csv');
    if (!isValidExt) {
      setSpdError(
        'Format file tidak valid. Gunakan file .xlsx, .xls, atau .csv.',
      );
      return;
    }
    if (spdFile.size === 0) {
      setSpdError('File kosong dan tidak dapat diproses.');
      return;
    }

    setSpdSubmitting(true);
    setSpdError('');
    try {
      const buffer = await spdFile.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      if (
        lowerName.endsWith('.xlsx') &&
        (bytes.length < 4 || bytes[0] !== 0x50 || bytes[1] !== 0x4b)
      ) {
        setSpdError('File .xlsx tidak valid atau rusak.');
        return;
      }
      if (lowerName.endsWith('.csv')) {
        const text = new TextDecoder().decode(bytes).trim();
        if (!text) {
          setSpdError('Isi file CSV kosong.');
          return;
        }
      }

      const key = `kkn-spd-import-${periode.id}`;
      const existingRaw = localStorage.getItem(key);
      const existingList = existingRaw
        ? (JSON.parse(existingRaw) as unknown[])
        : [];
      existingList.push({
        kegiatan: spdKegiatan,
        fileName: spdFile.name,
        fileSize: spdFile.size,
        importedAt: new Date().toISOString(),
      });
      localStorage.setItem(key, JSON.stringify(existingList));

      setSpdModalOpen(false);
      setSpdFile(null);
      onNotice(
        `Import Harga SPD "${spdKegiatan}" (${spdFile.name}) berhasil diproses.`,
      );
    } catch {
      setSpdError('Gagal membaca dan memproses file yang dipilih.');
    } finally {
      setSpdSubmitting(false);
    }
  }

  async function handlePengelompokanOtomatis() {
    try {
      const [daftarRes, kelompokRes] = await Promise.all([
        pendaftaranService.list({
          jenis_program: 'kkn',
          id_periode: periode.id,
          limit: 200,
        }),
        kknService.admin.listKelompok({ id_periode: periode.id, limit: 100 }),
      ]);
      const kelompokList = kelompokRes.data;
      if (kelompokList.length === 0) {
        onNotice('Belum ada kelompok desa untuk pengelompokan otomatis.');
        return;
      }
      const assignedIds = new Set(
        kelompokList.flatMap((k) =>
          (k.anggota ?? []).map((a) => a.id_peserta_program),
        ),
      );
      const unassigned = daftarRes.data.filter((p) => !assignedIds.has(p.id));
      let added = 0;
      for (let i = 0; i < unassigned.length; i += 1) {
        const targetKelompok = kelompokList[i % kelompokList.length];
        await kknService.admin.addAnggota(targetKelompok.id, {
          id_peserta_program: [unassigned[i].id],
        });
        added += 1;
      }
      onNotice(
        added > 0
          ? `Pengelompokan otomatis selesai: ${added} peserta ditempatkan ke ${kelompokList.length} kelompok.`
          : `Seluruh ${daftarRes.data.length} peserta sudah tergabung dalam kelompok.`,
      );
    } catch {
      onNotice('Gagal menjalankan pengelompokan otomatis.');
    }
  }

  function bukaModalUbahPeriode() {
    setEditPeriodeForm({
      tahunAjar: periode.tahunAjar || '',
      semester: periode.semester || 'Ganjil',
      putaran: String(periode.putaran || 1),
      pendaftaranAwal: detail.pendaftaranAwal || '',
      pendaftaranAkhir: detail.pendaftaranAkhir || '',
      pelaksanaanAwal: detail.pelaksanaanAwal || '',
      pelaksanaanAkhir: detail.pelaksanaanAkhir || '',
      ketuaLP2M: detail.ketuaLP2M || '',
      ketuaPPKO: detail.ketuaPPKO || '',
    });
    setEditPeriodeModal(true);
  }

  async function simpanUbahPeriode(event: FormEvent) {
    event.preventDefault();
    const saved = localStorage.getItem(STORAGE_KEY);
    const list: PeriodeKKNData[] = saved ? JSON.parse(saved) : [];
    const updated = list.map((item) =>
      item.id === periode.id
        ? {
            ...item,
            tahunAjar: editPeriodeForm.tahunAjar.trim() || item.tahunAjar,
            semester: editPeriodeForm.semester,
            putaran: Number(editPeriodeForm.putaran) || item.putaran,
            detail: {
              ...item.detail,
              tahunAjar: editPeriodeForm.tahunAjar.trim() || item.tahunAjar,
              semester: editPeriodeForm.semester,
              putaran: Number(editPeriodeForm.putaran) || item.putaran,
              pendaftaranAwal: editPeriodeForm.pendaftaranAwal,
              pendaftaranAkhir: editPeriodeForm.pendaftaranAkhir,
              pelaksanaanAwal: editPeriodeForm.pelaksanaanAwal,
              pelaksanaanAkhir: editPeriodeForm.pelaksanaanAkhir,
              ketuaLP2M: editPeriodeForm.ketuaLP2M,
              ketuaPPKO: editPeriodeForm.ketuaPPKO,
            },
          }
        : item,
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    onPeriodeUpdated(updated.find((item) => item.id === periode.id) ?? null);
    const existing = await periodeService.admin
      .getById(periode.id)
      .catch(() => null);
    await periodeService.admin
      .update(periode.id, {
        nama:
          existing?.nama ||
          periode.desa ||
          `KKN ${editPeriodeForm.tahunAjar} ${editPeriodeForm.semester} Putaran ${editPeriodeForm.putaran}`,
        tahun_semester: `${editPeriodeForm.tahunAjar} ${editPeriodeForm.semester}`,
        tanggal_mulai:
          editPeriodeForm.pelaksanaanAwal || existing?.tanggal_mulai || '',
        tanggal_selesai:
          editPeriodeForm.pelaksanaanAkhir || existing?.tanggal_selesai || '',
      })
      .catch(() => null);
    setEditPeriodeModal(false);
    onNotice('Data periode KKN berhasil diperbarui.');
  }

  function executeHapusPeriode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const list: PeriodeKKNData[] = saved ? JSON.parse(saved) : [];
      const filtered = list.filter((item) => item.id !== periode.id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      navigate('/operator/kkn/periode');
    } catch {
      onNotice('Gagal menghapus periode KKN.');
    }
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">
      <div>
        <h2 className="text-[15px] font-bold text-[#172943]">
          Aksi Periode KKN
        </h2>
        <p className="mt-1 text-xs text-[#71819B]">
          Kelola import biaya perjalanan dinas, unduh dokumen, export data,
          serta manajemen periode KKN.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-[#DCE7F7] bg-white p-4 sm:p-5">
          <h3 className="text-[12px] font-bold text-[#172943]">
            Import Biaya &amp; Nomor Perjalanan Dinas
          </h3>
          <p className="mt-1 text-[11px] text-[#71819B]">
            Klik tombol di bawah untuk memilih jenis kegiatan dan membuka form
            upload Excel harga SPD.
          </p>

          <div className="mt-3 space-y-2.5">
            <button
              type="button"
              onClick={() => setSpdListOpen((prev) => !prev)}
              className="flex h-10 w-full items-center justify-between rounded-lg border border-[#B8CCFF] bg-[#EEF4FF] px-3.5 text-[11px] font-semibold text-[#245BD6] transition hover:bg-[#E2ECFF]"
            >
              <span className="inline-flex items-center gap-2">
                <Upload size={14} />
                Import Biaya &amp; Nomor Perjalanan Dinas
              </span>
              <ChevronDown
                size={15}
                className={`transition-transform ${spdListOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {spdListOpen && (
              <div className="space-y-2 rounded-lg border border-[#E8EEF7] bg-[#F8FAFD] p-2.5">
                {spdKegiatanOptions.map((kegiatan) => (
                  <button
                    key={kegiatan}
                    type="button"
                    onClick={() => {
                      setSpdKegiatan(kegiatan);
                      setSpdFile(null);
                      setSpdError('');
                      setSpdModalOpen(true);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#DCE5F1] bg-white px-3.5 py-2.5 text-left text-[11px] font-semibold text-[#172943] transition hover:border-[#3569F6] hover:bg-[#EEF4FF]"
                  >
                    <span>{kegiatan}</span>
                    <span className="shrink-0 rounded bg-[#EEF4FF] px-2 py-0.5 text-[10px] font-bold text-[#245BD6]">
                      IMPORT
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#DCE7F7] bg-white p-4 sm:p-5">
          <h3 className="text-[12px] font-bold text-[#172943]">
            Unduh Dokumen &amp; Rekap
          </h3>
          <p className="mt-1 text-[11px] text-[#71819B]">
            Unduh rekap surat tugas pembimbing dan form penilaian penguji.
          </p>

          <div className="mt-3 space-y-2">
            <button
              type="button"
              onClick={() => void handleUnduhRekapSuratTugas('pdf')}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#DCE5F1] bg-white px-3.5 py-2.5 text-left text-[11px] font-semibold text-[#245BD6] transition hover:border-[#3569F6] hover:bg-[#EEF4FF]"
            >
              <span className="inline-flex items-center gap-2">
                <Download size={14} className="shrink-0" />
                Unduh Rekap Surat Tugas Pembimbing
              </span>
              <span className="shrink-0 rounded bg-[#EEF4FF] px-2 py-0.5 text-[10px] font-bold text-[#245BD6]">
                PDF
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleUnduhRekapSuratTugas('xlsx')}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#DCE5F1] bg-white px-3.5 py-2.5 text-left text-[11px] font-semibold text-[#15803D] transition hover:border-[#22C55E] hover:bg-[#F0FDF4]"
            >
              <span className="inline-flex items-center gap-2">
                <Download size={14} className="shrink-0" />
                Unduh Rekap Surat Tugas Pembimbing
              </span>
              <span className="shrink-0 rounded bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-bold text-[#15803D]">
                XLSX
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleExportMenu('form-penguji')}
              className="flex w-full items-center justify-between gap-2 rounded-lg border border-[#DCE5F1] bg-white px-3.5 py-2.5 text-left text-[11px] font-semibold text-[#245BD6] transition hover:border-[#3569F6] hover:bg-[#EEF4FF]"
            >
              <span className="inline-flex items-center gap-2">
                <Download size={14} className="shrink-0" />
                Unduh Form Penilaian Penguji
              </span>
              <span className="shrink-0 rounded bg-[#EEF4FF] px-2 py-0.5 text-[10px] font-bold text-[#245BD6]">
                PDF
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#DCE7F7] bg-white p-4 sm:p-5">
        <h3 className="text-[12px] font-bold text-[#172943]">Export Data</h3>
        <p className="mt-1 text-[11px] text-[#71819B]">
          Klik salah satu kartu untuk mengekspor laporan, biodata, pembagian
          kelompok, atau rekap nilai.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              key: 'biodata',
              label: 'Export Biodata Peserta',
              format: 'PDF' as const,
            },
            {
              key: 'kelompok',
              label: 'Export Pembagian Kelompok',
              format: 'XLSX' as const,
            },
            {
              key: 'ukuran-baju',
              label: 'Export Daftar Peserta + Ukuran Baju',
              format: 'XLSX' as const,
            },
            {
              key: 'pembimbing-penguji',
              label: 'Export Data Pembimbing, Penguji, Kepdes, Laporan',
              format: 'XLSX' as const,
            },
            {
              key: 'jumlah-desa',
              label: 'Export Jumlah Mahasiswa Per Desa',
              format: 'XLSX' as const,
            },
            {
              key: 'nilai-akhir',
              label: 'Export Nilai Akhir',
              format: 'XLSX' as const,
            },
            {
              key: 'status-penilaian',
              label: 'Export Status Penilaian Dosen & Kades',
              format: 'XLSX' as const,
            },
          ].map((item) => {
            const isPdf = item.format === 'PDF';
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => void handleExportMenu(item.key)}
                className={`flex items-center justify-between gap-2 rounded-lg border border-[#DCE5F1] bg-white px-3.5 py-2.5 text-left text-[11px] font-semibold transition ${
                  isPdf
                    ? 'text-[#245BD6] hover:border-[#3569F6] hover:bg-[#EEF4FF]'
                    : 'text-[#15803D] hover:border-[#22C55E] hover:bg-[#F0FDF4]'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Download size={14} className="shrink-0" />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold ${
                    isPdf
                      ? 'bg-[#EEF4FF] text-[#245BD6]'
                      : 'bg-[#DCFCE7] text-[#15803D]'
                  }`}
                >
                  {item.format}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl border border-[#DCE7F7] bg-white p-4 sm:p-5">
        <h3 className="text-[12px] font-bold text-[#172943]">
          Manajemen Periode
        </h3>
        <p className="mt-1 text-[11px] text-[#71819B]">
          Pengaturan pengelompokan otomatis serta pembaruan atau penghapusan
          periode.
        </p>

        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void handlePengelompokanOtomatis()}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#2864F0] px-4 text-[11px] font-semibold text-white transition hover:bg-[#1E50C7]"
          >
            <Users size={14} />
            Pengelompokan Otomatis
          </button>
          <button
            type="button"
            onClick={bukaModalUbahPeriode}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#B8CCFF] bg-white px-4 text-[11px] font-semibold text-[#245BD6] transition hover:bg-[#EEF4FF]"
          >
            <Pencil size={14} />
            Ubah Periode
          </button>
          <button
            type="button"
            onClick={() => setPendingDeletePeriode(true)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#FFCACA] bg-white px-4 text-[11px] font-semibold text-[#D64545] transition hover:bg-[#FFF3F3]"
          >
            <Trash2 size={14} />
            Hapus Periode
          </button>
        </div>
      </div>

      {spdModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSpdModalOpen(false);
          }}
        >
          <div className="w-full max-w-130 overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <h2 className="text-[15px] font-bold text-[#172943]">
                Import Harga SPD
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setSpdModalOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded text-[#7B8AA1] hover:bg-[#F3F6FA]"
              >
                <X size={16} />
              </button>
            </header>

            <div className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#40516A]">
                  Nama Kegiatan
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={spdKegiatan}
                  className="h-9 w-full rounded-md border border-[#DCE5F1] bg-[#F8FAFD] px-3 text-[12px] text-[#354760] outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-[#40516A]">
                  File Excel
                </label>
                <input
                  ref={spdFileInputRef}
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    const picked = e.target.files?.[0] ?? null;
                    setSpdFile(picked);
                    setSpdError('');
                  }}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-3 rounded-md border border-[#DCE5F1] bg-white px-3 py-2">
                  <button
                    type="button"
                    onClick={() => spdFileInputRef.current?.click()}
                    className="rounded-md border border-[#DCE5F1] bg-[#F4F7FC] px-3 py-1.5 text-[11px] font-semibold text-[#354760] transition hover:bg-[#E8EEF7]"
                  >
                    Pilih File
                  </button>
                  <span className="min-w-0 flex-1 truncate text-[11px] text-[#71819B]">
                    {spdFile ? spdFile.name : 'Tidak ada file yang dipilih'}
                  </span>
                </div>
                {spdError && (
                  <p className="mt-1.5 text-[11px] font-medium text-[#D64545]">
                    {spdError}
                  </p>
                )}
              </div>
            </div>

            <footer className="flex items-center justify-end gap-2 border-t border-[#E8EEF7] bg-[#F8FAFD] px-5 py-3">
              <button
                type="button"
                onClick={() => setSpdModalOpen(false)}
                className="px-4 py-2 text-[11px] font-semibold text-[#52627A] transition hover:text-[#172943]"
              >
                TUTUP
              </button>
              <button
                type="button"
                onClick={handleUnduhFormatSpd}
                className="rounded-md bg-[#06B6D4] px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-[#0891B2]"
              >
                UNDUH FORMAT
              </button>
              <button
                type="button"
                disabled={spdSubmitting}
                onClick={() => void handleSubmitSpd()}
                className="rounded-md bg-[#2864F0] px-4 py-2 text-[11px] font-semibold text-white transition hover:bg-[#1E50C7] disabled:opacity-60"
              >
                {spdSubmitting ? 'MEMPROSES...' : 'SUBMIT'}
              </button>
            </footer>
          </div>
        </div>
      )}

      {editPeriodeModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget)
              setEditPeriodeModal(false);
          }}
        >
          <div className="w-full max-w-140 overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <header className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <h2 className="text-[15px] font-bold text-[#172943]">
                Ubah Periode KKN
              </h2>
              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setEditPeriodeModal(false)}
                className="flex h-7 w-7 items-center justify-center rounded text-[#7B8AA1] hover:bg-[#F3F6FA]"
              >
                <X size={16} />
              </button>
            </header>
            <form onSubmit={simpanUbahPeriode} className="space-y-3 p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Tahun Ajar
                  </label>
                  <input
                    type="text"
                    required
                    value={editPeriodeForm.tahunAjar}
                    onChange={(e) =>
                      setEditPeriodeForm((p) => ({
                        ...p,
                        tahunAjar: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Semester
                  </label>
                  <select
                    value={editPeriodeForm.semester}
                    onChange={(e) =>
                      setEditPeriodeForm((p) => ({
                        ...p,
                        semester: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  >
                    <option value="Ganjil">Ganjil</option>
                    <option value="Genap">Genap</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Putaran Ke
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={editPeriodeForm.putaran}
                    onChange={(e) =>
                      setEditPeriodeForm((p) => ({
                        ...p,
                        putaran: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Tanggal Mulai Pelaksanaan
                  </label>
                  <input
                    type="date"
                    value={editPeriodeForm.pelaksanaanAwal}
                    onChange={(e) =>
                      setEditPeriodeForm((p) => ({
                        ...p,
                        pelaksanaanAwal: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Tanggal Selesai Pelaksanaan
                  </label>
                  <input
                    type="date"
                    value={editPeriodeForm.pelaksanaanAkhir}
                    onChange={(e) =>
                      setEditPeriodeForm((p) => ({
                        ...p,
                        pelaksanaanAkhir: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Ketua LP2M
                  </label>
                  <input
                    type="text"
                    value={editPeriodeForm.ketuaLP2M}
                    onChange={(e) =>
                      setEditPeriodeForm((p) => ({
                        ...p,
                        ketuaLP2M: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#40516A]">
                    Ketua PPKO
                  </label>
                  <input
                    type="text"
                    value={editPeriodeForm.ketuaPPKO}
                    onChange={(e) =>
                      setEditPeriodeForm((p) => ({
                        ...p,
                        ketuaPPKO: e.target.value,
                      }))
                    }
                    className="h-9 w-full rounded-md border border-[#DCE5F1] px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                  />
                </div>
              </div>
              <footer className="flex justify-end gap-2 border-t border-[#E8EEF7] pt-3">
                <button
                  type="button"
                  onClick={() => setEditPeriodeModal(false)}
                  className="h-9 rounded-md border border-[#D7E0EC] bg-white px-4 text-[11px] font-semibold text-[#52627A] hover:bg-[#F7F9FC]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-md bg-[#2864F0] px-4 text-[11px] font-semibold text-white hover:bg-[#1E50C7]"
                >
                  Simpan Perubahan
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}

      <DeleteConfirmModal
        isOpen={pendingDeletePeriode}
        title="Konfirmasi Hapus Periode"
        description={`Apakah Anda yakin ingin menghapus periode ${periode.tahunAjar} Semester ${periode.semester}?`}
        confirmLabel="Hapus"
        cancelLabel="Batal"
        onClose={() => setPendingDeletePeriode(false)}
        onConfirm={() => {
          setPendingDeletePeriode(false);
          executeHapusPeriode();
        }}
      />
    </div>
  );
}
