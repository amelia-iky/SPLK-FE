import { Check, Pencil, Search, Trash2, Upload, X } from 'lucide-react';
import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { spdService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

type Dosen = {
  id: number;
  nip: string;
  nama: string;
  nomorSurat: string;
  tanggalSurat: string;
  isFromBackend?: boolean;
  idDosen?: number;
  idPesertaProgram?: number;
  tujuan?: string;
  jenisSurat?: string;
  nomorSuratAsli?: string;
  tahunSemester?: string;
  uraian?: string;
  tanggalSuratAsli?: string;
};

const STORAGE_KEY = 'kkn-surat-tugas-dosen';

const DATA_AWAL: Dosen[] = [
  {
    id: 1,
    nip: '197805122005011002',
    nama: 'Dr. I Made Sutama, S.Pd., M.Pd.',
    nomorSurat: '123/UN48.16/DT/2026',
    tanggalSurat: '2026-07-10 s.d. 2026-07-15',
  },
  {
    id: 2,
    nip: '198203152008121001',
    nama: 'Ni Luh Putu Sri Wahyuni, S.Pd., M.Pd.',
    nomorSurat: '124/UN48.16/DT/2026',
    tanggalSurat: '2026-07-12 s.d. 2026-07-16',
  },
  {
    id: 3,
    nip: '197912202006041003',
    nama: 'Dr. I Gede Sujana, M.Si.',
    nomorSurat: '125/UN48.16/DT/2026',
    tanggalSurat: '2026-07-15 s.d. 2026-07-20',
  },
];

const formatTanggal = (value: string) => {
  if (!value) return '-';
  if (value.includes('s.d.')) return value;

  const tanggal = new Date(`${value}T00:00:00`);

  return Number.isNaN(tanggal.getTime())
    ? value
    : tanggal.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
};

const fieldClass =
  'h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[12px] text-[#354760] outline-none transition placeholder:text-[#9AA8BA] focus:border-[#3569F6] focus:ring-2 focus:ring-[#3569F6]/10';

const labelClass = 'mb-1.5 block text-[11px] font-semibold text-[#40516A]';

export default function SuratTugasDosen() {
  const [dataDosen, setDataDosen] = useState<Dosen[]>(() => {
    try {
      const tersimpan = localStorage.getItem(STORAGE_KEY);
      return tersimpan ? (JSON.parse(tersimpan) as Dosen[]) : DATA_AWAL;
    } catch {
      return DATA_AWAL;
    }
  });
  const [isFallback, setIsFallback] = useState(false);
  const [fallbackReason, setFallbackReason] = useState('');
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);
  const [cari, setCari] = useState('');
  const [dosenEdit, setDosenEdit] = useState<Dosen | null>(null);

  const [nip, setNip] = useState('');
  const [nama, setNama] = useState('');
  const [nomorSurat, setNomorSurat] = useState('');
  const [tanggalMulai, setTanggalMulai] = useState('');
  const [tanggalSelesai, setTanggalSelesai] = useState('');

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const res = await spdService.list({
          jenis_program: 'kkn',
          page: 1,
          limit: 100,
        });
        if (!active) return;

        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length === 0) {
          setIsFallback(true);
          const reason =
            'Menampilkan data contoh SPD KKN karena data dari backend/seed masih kosong.';
          setFallbackReason(reason);
          setDummyFallbackStatus(true, reason);
          return;
        }

        const mapped: Dosen[] = list.map((s) => {
          const record = s as unknown as Record<string, unknown>;
          const namaUser =
            typeof record.nama_user === 'string' ? record.nama_user : '';
          const idDosen =
            typeof record.id_dosen === 'number' ? record.id_dosen : s.id_dosen;
          const idPesertaProgram =
            typeof record.id_peserta_program === 'number'
              ? record.id_peserta_program
              : undefined;
          const tujuan =
            typeof record.tujuan === 'string' ? record.tujuan : undefined;
          const jenisSurat =
            typeof record.jenis_surat === 'string'
              ? record.jenis_surat
              : undefined;
          const nomorSuratAsli =
            typeof record.nomor_surat === 'string'
              ? record.nomor_surat
              : undefined;
          const tahunSemester =
            typeof record.tahun_semester === 'string'
              ? record.tahun_semester
              : undefined;
          const uraian =
            typeof record.uraian === 'string' ? record.uraian : undefined;
          const tanggalSuratAsli =
            typeof record.tanggal_surat === 'string'
              ? record.tanggal_surat
              : undefined;

          const tglBerangkat = (s.tanggal_berangkat || '').slice(0, 10);
          const tglKembali = (s.tanggal_kembali || tglBerangkat).slice(0, 10);

          return {
            id: s.id,
            nip: s.nip_dosen || '-',
            nama: s.nama_dosen || namaUser || '-',
            nomorSurat:
              nomorSuratAsli ||
              `SPD-${String(s.id).padStart(3, '0')}/UN48.16/KKN/${(tglBerangkat || '2026').slice(0, 4)}`,
            tanggalSurat:
              tglBerangkat && tglKembali && tglKembali !== tglBerangkat
                ? `${tglBerangkat} s.d. ${tglKembali}`
                : tglBerangkat || '-',
            isFromBackend: s.id > 0,
            idDosen,
            idPesertaProgram,
            tujuan,
            jenisSurat,
            nomorSuratAsli,
            tahunSemester,
            uraian,
            tanggalSuratAsli,
          };
        });

        setDataDosen(mapped);
        setIsFallback(false);
        setFallbackReason('');
        setDummyFallbackStatus(false);
      } catch {
        if (!active) return;
        setIsFallback(true);
        const reason =
          'Menampilkan data contoh SPD KKN karena gagal memuat data dari backend.';
        setFallbackReason(reason);
        setDummyFallbackStatus(true, reason);
      }
    })();

    return () => {
      active = false;
      setDummyFallbackStatus(false);
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataDosen));
    } catch {
      // Abaikan jika storage penuh
    }
  }, [dataDosen]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => setNotice(''), 3000);

    return () => window.clearTimeout(timer);
  }, [notice]);

  const dataTampil = useMemo(() => {
    const keyword = cari.trim().toLowerCase();

    return dataDosen.filter((item) =>
      `${item.nip} ${item.nama} ${item.nomorSurat} ${item.tanggalSurat}`
        .toLowerCase()
        .includes(keyword),
    );
  }, [dataDosen, cari]);

  const bukaEdit = (item: Dosen) => {
    setDosenEdit(item);
    setNip(item.nip);
    setNama(item.nama);
    setNomorSurat(item.nomorSurat);
    const parts = item.tanggalSurat.split(/\s*s\.d\.\s*|\s*-\s*|\s*sampai\s*/i);
    setTanggalMulai(parts[0]?.trim() || item.tanggalSurat);
    setTanggalSelesai(
      parts[1]?.trim() || parts[0]?.trim() || item.tanggalSurat,
    );
    setError('');
  };

  const handleImport = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      setNotice('Format file tidak valid. Gunakan file CSV.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        setNotice('File CSV kosong atau tidak memiliki baris data.');
        return;
      }

      const parseLine = (line: string) =>
        line
          .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
          .map((value) =>
            value.trim().replace(/^"|"$/g, '').replace(/""/g, '"'),
          );

      const headers = parseLine(lines[0]).map((h) =>
        h.toLowerCase().replace(/[\s_-]/g, ''),
      );

      const getVal = (vals: string[], ...keys: string[]) => {
        const idx = headers.findIndex((h) => keys.includes(h));
        return idx >= 0 ? (vals[idx] ?? '') : '';
      };

      const parsed: Dosen[] = lines
        .slice(1)
        .map((line, index) => {
          const vals = parseLine(line);
          const nipVal = getVal(vals, 'nip', 'nipdosen');
          const namaVal = getVal(vals, 'nama', 'namadosen', 'dosen');
          const nomorSuratVal = getVal(
            vals,
            'nomorsurat',
            'nomorsurattugas',
            'nomorspd',
            'nospd',
            'nomor',
          );
          const tanggalVal =
            getVal(vals, 'tanggal', 'tanggalsurat', 'rentangtanggal', 'tgl') ||
            '2026-07-15';

          return {
            id: -(Date.now() + index),
            nip:
              nipVal || `198${String(index + 10).padStart(2, '0')}0101201001`,
            nama: namaVal || `Dosen ${index + 1}`,
            nomorSurat: nomorSuratVal || `12${index + 6}/UN48.16/DT/2026`,
            tanggalSurat: tanggalVal,
            isFromBackend: false,
          };
        })
        .filter((item) => item.nip || item.nama);

      if (parsed.length === 0) {
        setNotice('Tidak ada data valid yang dapat diimpor dari file CSV.');
        return;
      }

      setDataDosen((old) => [...parsed, ...old]);
      setNotice(`${parsed.length} data SPD berhasil diimpor (lokal).`);
      event.target.value = '';
    };

    reader.onerror = () => {
      setNotice('Gagal membaca file CSV.');
    };

    reader.readAsText(file);
  };

  const simpanData = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!nip.trim() || !nama.trim() || !nomorSurat.trim() || !tanggalMulai) {
      setError('Semua data wajib diisi.');
      return;
    }

    if (tanggalSelesai && tanggalMulai && tanggalSelesai < tanggalMulai) {
      setError('Tanggal selesai tidak boleh sebelum tanggal mulai.');
      return;
    }

    const nipDuplikat = dataDosen.some(
      (item) => item.nip === nip.trim() && item.id !== dosenEdit?.id,
    );

    if (nipDuplikat) {
      setError('NIP dosen sudah terdaftar.');
      return;
    }

    if (dosenEdit) {
      const tanggalStr =
        tanggalSelesai && tanggalSelesai !== tanggalMulai
          ? `${tanggalMulai} s.d. ${tanggalSelesai}`
          : tanggalMulai;

      const canUpdateBackend =
        Boolean(dosenEdit.isFromBackend) &&
        dosenEdit.id > 0 &&
        typeof dosenEdit.idDosen === 'number' &&
        typeof dosenEdit.idPesertaProgram === 'number' &&
        Boolean(dosenEdit.tujuan);

      if (canUpdateBackend) {
        try {
          await spdService.update(dosenEdit.id, {
            id_dosen: dosenEdit.idDosen!,
            id_peserta_program: dosenEdit.idPesertaProgram!,
            tujuan: dosenEdit.tujuan!,
            tanggal_berangkat: tanggalMulai,
            tanggal_kembali: tanggalSelesai || tanggalMulai,
            jenis_surat: dosenEdit.jenisSurat,
            nomor_surat: nomorSurat.trim(),
            tahun_semester: dosenEdit.tahunSemester,
            uraian: dosenEdit.uraian,
            tanggal_surat: dosenEdit.tanggalSuratAsli,
          });
        } catch {
          // Tetap perbarui state lokal bila gagal ke BE
        }
      }

      setDataDosen((old) =>
        old.map((item) =>
          item.id === dosenEdit.id
            ? {
                ...item,
                nip: nip.trim(),
                nama: nama.trim(),
                nomorSurat: nomorSurat.trim(),
                tanggalSurat: tanggalStr,
              }
            : item,
        ),
      );

      setNotice('Data SPD berhasil diperbarui.');
      setDosenEdit(null);
    }
  };

  const hapusData = (item: Dosen) => {
    setPendingDeleteAction(() => () => executeHapusData(item));
  };

  const executeHapusData = async (item: Dosen) => {
    if (item.isFromBackend && item.id > 0) {
      try {
        await spdService.delete(item.id);
      } catch {
        // Tetap hapus dari state lokal bila gagal ke BE
      }
    }

    setDataDosen((old) => old.filter((data) => data.id !== item.id));
    setNotice('Data SPD berhasil dihapus.');
  };

  const tutupModal = () => {
    setDosenEdit(null);
    setError('');
  };

  return (
    <div className="p-0">
      {isFallback && (
        <div
          role="note"
          className="mb-5 rounded-[10px] border border-amber-300 bg-amber-50 px-4 py-3 text-[11px] text-amber-900"
        >
          <span className="font-semibold">Mode Data Contoh:</span>{' '}
          {fallbackReason}
        </div>
      )}

      {/* CARD 1: JUDUL & PENCARIAN */}
      <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
        <div className="px-4 pb-3 pt-4 sm:px-5">
          <h2 className="text-[13px] font-bold text-[#172943]">
            SPD dan Surat Tugas Dosen
          </h2>

          <p className="mt-1 text-[11px] text-[#71819B]">
            Kelola data dosen dan surat tugas dalam periode KKN.
          </p>
        </div>

        <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex h-9 min-w-0 max-w-130 flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
            <Search size={15} className="shrink-0 text-[#8EA3C0]" />

            <input
              type="text"
              value={cari}
              onChange={(event) => setCari(event.target.value)}
              placeholder="Cari NIP, nama dosen, atau nomor surat..."
              aria-label="Cari surat tugas dosen"
              className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
            />
          </div>

          <label className="inline-flex h-9 min-w-35 cursor-pointer shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]">
            <Upload size={14} />
            Import Data SPD
            <input
              type="file"
              accept=".csv"
              onChange={handleImport}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* CARD 2: TABEL DATA SPD */}
      <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-212.5 border-collapse text-left">
            <thead>
              <tr className="border-y border-[#DCE7F8] bg-[#F7F9FC]">
                <th className="w-14 px-4 py-3 text-center text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  No
                </th>
                <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  NIP
                </th>
                <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  Nama Dosen
                </th>
                <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  Nomor Surat Tugas / SPD
                </th>
                <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  Rentang Tanggal Pelaksanaan
                </th>
                <th className="px-4 py-3 text-center text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {dataTampil.map((item, index) => (
                <tr
                  key={item.id}
                  className="border-b border-[#EDF1F7] last:border-b-0 transition hover:bg-[#FCFDFF]"
                >
                  <td className="whitespace-nowrap px-4 py-4 text-center text-[10px] text-[#8291A8]">
                    {index + 1}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#465670]">
                    {item.nip}
                  </td>

                  <td className="px-4 py-4 text-[10px] font-semibold leading-4 text-[#273750]">
                    {item.nama}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#465670]">
                    {item.nomorSurat}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#465670]">
                    {formatTanggal(item.tanggalSurat)}
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        title="Edit data"
                        aria-label={`Edit ${item.nama}`}
                        onClick={() => bukaEdit(item)}
                        className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        title="Hapus data"
                        aria-label={`Hapus ${item.nama}`}
                        onClick={() => hapusData(item)}
                        className="flex h-9 w-9 items-center justify-center rounded-md border border-[#FFB8B8] bg-white text-[#FF3333] transition hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {dataTampil.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                  >
                    {cari
                      ? 'Tidak ada data yang sesuai dengan pencarian.'
                      : 'Belum ada data surat tugas dosen.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] text-[#8291A8]">
            Menampilkan {dataTampil.length} dari {dataDosen.length} data dosen
          </p>
        </div>
      </div>

      {/* MODAL EDIT SPD */}
      {dosenEdit && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-[#14233B]/45 p-4">
          <form
            onSubmit={simpanData}
            className="my-auto w-full max-w-120 overflow-hidden rounded-xl border border-[#E2EAF5] bg-white shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <Pencil size={17} />
                </div>

                <div>
                  <h2 className="text-[14px] font-semibold text-[#263750]">
                    Edit Data SPD / Surat Tugas
                  </h2>
                  <p className="text-[10px] text-[#8291A8]">
                    Perbarui informasi dan rentang tanggal pelaksanaan SPD.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={tutupModal}
                aria-label="Tutup modal"
                className="rounded-md p-1 text-[#91A0B5] transition hover:bg-[#F1F5FA] hover:text-[#34445E]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3.5 p-5">
              <div>
                <label className={labelClass}>
                  NIP Dosen <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  value={nip}
                  onChange={(event) => setNip(event.target.value)}
                  placeholder="Masukkan NIP dosen"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Nama Dosen <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  value={nama}
                  onChange={(event) => setNama(event.target.value)}
                  placeholder="Masukkan nama lengkap dosen"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Nomor Surat Tugas / SPD{' '}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  value={nomorSurat}
                  onChange={(event) => setNomorSurat(event.target.value)}
                  placeholder="Masukkan nomor surat tugas / SPD"
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  Rentang Tanggal Pelaksanaan SPD{' '}
                  <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[9px] text-[#8291A8]">
                      Tanggal Mulai
                    </span>
                    <input
                      required
                      type="date"
                      value={tanggalMulai}
                      onChange={(event) => setTanggalMulai(event.target.value)}
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <span className="text-[9px] text-[#8291A8]">
                      Tanggal Selesai
                    </span>
                    <input
                      required
                      type="date"
                      value={tanggalSelesai}
                      onChange={(event) =>
                        setTanggalSelesai(event.target.value)
                      }
                      className={fieldClass}
                    />
                  </div>
                </div>
              </div>

              {error && <p className="text-[11px] text-red-600">{error}</p>}
            </div>

            <div className="flex justify-end gap-2 border-t border-[#E8EEF7] bg-[#FBFCFE] px-5 py-3.5">
              <button
                type="button"
                onClick={tutupModal}
                className="h-9 rounded-md border border-[#DCE5F1] bg-white px-4 text-[11px] font-semibold text-[#52627A] transition hover:bg-[#F5F8FC]"
              >
                Batal
              </button>

              <button
                type="submit"
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[#2860E8] px-4 text-[11px] font-semibold text-white transition hover:bg-[#194DBD]"
              >
                <Check size={14} />
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* NOTIFIKASI */}
      {notice && (
        <div
          role="status"
          className="fixed right-5 top-5 z-[150] rounded-lg border border-[#C9D9FF] bg-white px-4 py-3 text-xs text-[#273750] shadow-lg"
        >
          {notice}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={pendingDeleteAction !== null}
        title="Konfirmasi Hapus"
        description="Apakah Anda yakin ingin menghapus data ini?"
        confirmLabel="Hapus"
        cancelLabel="Batal"
        onClose={() => setPendingDeleteAction(null)}
        onConfirm={() => {
          const action = pendingDeleteAction;
          setPendingDeleteAction(null);
          if (action) void action();
        }}
      />
    </div>
  );
}
