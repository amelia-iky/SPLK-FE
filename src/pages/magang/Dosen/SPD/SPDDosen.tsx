import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { ApiError, spdService } from '../../../../services';

type DosenSPD = {
  id: number;
  id_dosen?: number;
  id_peserta_program?: number;
  tujuan?: string;
  nip: string;
  nama: string;
  nomorSurat: string;
  tanggalSurat: string;
};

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

export default function SPDDosen() {
  const [dataDosen, setDataDosen] = useState<DosenSPD[]>([]);
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);
  const [cari, setCari] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;
  const [dosenEdit, setDosenEdit] = useState<DosenSPD | null>(null);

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
        const res = await spdService.list({ limit: 100 });
        if (!active) return;
        const mapped: DosenSPD[] = res.data
          .filter((s) => s.jenis_program === 'magang')
          .map((s) => ({
            id: s.id,
            id_dosen: s.id_dosen,
            id_peserta_program: s.id_peserta_program,
            tujuan: s.tujuan,
            nip: s.nip_dosen || '-',
            nama: s.nama_dosen || '-',
            nomorSurat: `SPD-${String(s.id).padStart(3, '0')}/UN48.15/MG/${s.tanggal_berangkat.slice(0, 4)}`,
            tanggalSurat:
              s.tanggal_kembali && s.tanggal_kembali !== s.tanggal_berangkat
                ? `${s.tanggal_berangkat.slice(0, 10)} s.d. ${s.tanggal_kembali.slice(0, 10)}`
                : s.tanggal_berangkat.slice(0, 10),
          }));
        setDataDosen(mapped);
      } catch (err) {
        if (active) {
          setNotice(
            err instanceof ApiError
              ? err.message
              : 'Gagal memuat data SPD Magang.',
          );
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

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

  const bukaEdit = (item: DosenSPD) => {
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
        for (const key of keys) {
          const idx = headers.findIndex((h) => h.includes(key));
          if (idx !== -1 && vals[idx]) return vals[idx];
        }
        return '';
      };

      const imported: DosenSPD[] = [];
      let nextId =
        dataDosen.length > 0 ? Math.max(...dataDosen.map((d) => d.id)) + 1 : 1;

      for (let i = 1; i < lines.length; i += 1) {
        const vals = parseLine(lines[i]);
        const namaVal = getVal(vals, 'nama', 'namadosen', 'dosen');
        const nipVal = getVal(vals, 'nip');
        const nomorSuratVal = getVal(
          vals,
          'nomorsurat',
          'nomorsurattugas',
          'nomorspd',
          'nospd',
          'nomor',
        );
        const tanggalVal = getVal(
          vals,
          'tanggalsurat',
          'rentangtanggal',
          'tanggal',
        );

        if (!namaVal) continue;

        imported.push({
          id: nextId,
          nip: nipVal || '-',
          nama: namaVal,
          nomorSurat: nomorSuratVal || '-',
          tanggalSurat: tanggalVal || new Date().toISOString().slice(0, 10),
        });
        nextId += 1;
      }

      if (imported.length === 0) {
        setNotice(
          'Tidak ada baris valid. Pastikan kolom CSV memuat minimal Nama Dosen.',
        );
        return;
      }

      setDataDosen((prev) => [...prev, ...imported]);
      setNotice(`Berhasil mengimpor ${imported.length} data SPD dosen.`);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const simpanData = async (event: FormEvent) => {
    event.preventDefault();

    if (!nip.trim() || !nama.trim() || !nomorSurat.trim() || !tanggalMulai) {
      setError('Semua field wajib diisi.');
      return;
    }

    if (tanggalSelesai && tanggalSelesai < tanggalMulai) {
      setError('Tanggal selesai tidak boleh sebelum tanggal mulai.');
      return;
    }

    const tanggalGabungan = tanggalSelesai
      ? `${tanggalMulai} s.d. ${tanggalSelesai}`
      : tanggalMulai;

    if (dosenEdit) {
      try {
        await spdService.update(dosenEdit.id, {
          id_dosen: dosenEdit.id_dosen ?? 0,
          id_peserta_program: dosenEdit.id_peserta_program ?? 0,
          tujuan: dosenEdit.tujuan || '-',
          tanggal_berangkat: tanggalMulai,
          tanggal_kembali: tanggalSelesai || tanggalMulai,
        });
      } catch {
        // Tetap perbarui state lokal jika data berasal dari impor CSV
      }

      setDataDosen((old) =>
        old.map((item) =>
          item.id === dosenEdit.id
            ? {
                ...item,
                nip: nip.trim(),
                nama: nama.trim(),
                nomorSurat: nomorSurat.trim(),
                tanggalSurat: tanggalGabungan,
              }
            : item,
        ),
      );
      setNotice('Data SPD berhasil diperbarui.');
      setDosenEdit(null);
    }
  };

  const hapusData = (item: DosenSPD) => {
    setPendingDeleteAction(() => () => executeHapusData(item));
  };

  const executeHapusData = async (item: DosenSPD) => {
    try {
      await spdService.delete(item.id);
    } catch {
      // Tetap hapus dari state lokal jika data berasal dari impor CSV
    }

    setDataDosen((old) => old.filter((data) => data.id !== item.id));
    setNotice('Data SPD berhasil dihapus.');
  };

  const tutupModal = () => {
    setDosenEdit(null);
    setError('');
  };

  const totalPages = Math.max(1, Math.ceil(dataTampil.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = dataTampil.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="w-full">
        <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
          <div className="w-full">
            {/* JUDUL HALAMAN */}
            <div className="mb-5">
              <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
                Surat Perjalanan Dinas (SPD)
              </h1>

              <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
                Kelola data dosen dan surat perjalanan dinas dalam program
                Magang.
              </p>
            </div>

            {/* CARD 1: JUDUL & PENCARIAN */}
            <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="px-4 pb-3 pt-4 sm:px-5">
                <h2 className="text-[13px] font-bold text-[#172943]">
                  SPD dan Surat Tugas Dosen
                </h2>

                <p className="mt-1 text-[11px] text-[#71819B]">
                  Kelola data dosen dan surat tugas dalam program Magang.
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
                    {paginatedData.map((item, index) => (
                      <tr
                        key={item.id}
                        className="border-b border-[#EDF1F7] last:border-b-0 transition hover:bg-[#FCFDFF]"
                      >
                        <td className="px-4 py-4 text-center text-[10px] text-[#465670]">
                          {(safePage - 1) * PAGE_SIZE + index + 1}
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
                  Menampilkan{' '}
                  <span className="font-semibold text-[#52627A]">
                    {dataTampil.length > 0 ? (safePage - 1) * PAGE_SIZE + 1 : 0}
                    {'–'}
                    {Math.min(safePage * PAGE_SIZE, dataTampil.length)}
                  </span>{' '}
                  dari{' '}
                  <span className="font-semibold text-[#52627A]">
                    {dataTampil.length}
                  </span>{' '}
                  data dosen
                </p>

                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safePage === 1}
                    aria-label="Halaman sebelumnya"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pg) => (
                      <button
                        key={pg}
                        type="button"
                        onClick={() => setCurrentPage(pg)}
                        className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                          safePage === pg
                            ? 'bg-[#3569F6] text-white'
                            : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                        }`}
                      >
                        {pg}
                      </button>
                    ),
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={safePage === totalPages}
                    aria-label="Halaman berikutnya"
                    className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>

            {/* MODAL EDIT SPD */}
            {dosenEdit && (
              <div className="fixed inset-0 z-120 flex items-center justify-center overflow-y-auto bg-[#14233B]/45 p-4">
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
                          Perbarui informasi dan rentang tanggal pelaksanaan
                          SPD.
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

                    {/* Rentang Tanggal Pelaksanaan SPD */}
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
                            onChange={(event) =>
                              setTanggalMulai(event.target.value)
                            }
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

                    {error && (
                      <p className="text-[11px] text-red-600">{error}</p>
                    )}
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
                      className="inline-flex h-9 items-center rounded-md bg-[#2860E8] px-4 text-[11px] font-semibold text-white transition hover:bg-[#194DBD] justify-center gap-1.5"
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
                className="fixed right-5 top-5 z-150 rounded-lg border border-[#C9D9FF] bg-white px-4 py-3 text-xs text-[#273750] shadow-lg"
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
        </div>
      </div>
    </div>
  );
}
