import { useMemo, useState, type FormEvent } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type Indikator = {
  id: number;
  nama: string;
  diperbarui: string;
};

// DATA CONTOH
const dataAwal: Indikator[] = [
  {
    id: 1,
    nama: 'Kemampuan mengelola pembelajaran',
    diperbarui: '10 November 2026',
  },
  {
    id: 2,
    nama: 'Kemampuan menyampaikan materi',
    diperbarui: '09 November 2026',
  },
  {
    id: 3,
    nama: 'Penguasaan materi pembelajaran',
    diperbarui: '08 November 2026',
  },
  {
    id: 4,
    nama: 'Kemampuan berkomunikasi dengan peserta didik',
    diperbarui: '07 November 2026',
  },
  {
    id: 5,
    nama: 'Kedisiplinan dan tanggung jawab',
    diperbarui: '06 November 2026',
  },
];

export default function PengaturanIndikator() {
  const [dataIndikator, setDataIndikator] = useState<Indikator[]>(dataAwal);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [modalForm, setModalForm] = useState(false);
  const [mode, setMode] = useState<'tambah' | 'edit'>('tambah');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [namaIndikator, setNamaIndikator] = useState('');
  const [error, setError] = useState('');
  const [hapusTarget, setHapusTarget] = useState<Indikator | null>(null);

  // FILTER DATA
  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return dataIndikator;

    return dataIndikator.filter((item) =>
      item.nama.toLowerCase().includes(keyword),
    );
  }, [search, dataIndikator]);

  // PAGINATION
  const totalHalaman = Math.max(1, Math.ceil(dataFilter.length / itemsPerPage));

  const halamanAktif = Math.min(currentPage, totalHalaman);

  const dataHalaman = useMemo(() => {
    const awal = (halamanAktif - 1) * itemsPerPage;
    return dataFilter.slice(awal, awal + itemsPerPage);
  }, [dataFilter, halamanAktif]);

  const nomorAwal =
    dataFilter.length === 0 ? 0 : (halamanAktif - 1) * itemsPerPage + 1;

  const nomorAkhir = Math.min(halamanAktif * itemsPerPage, dataFilter.length);

  // FORMAT TANGGAL
  const formatTanggal = () => {
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date());
  };

  // BUKA MODAL TAMBAH
  const bukaModalTambah = () => {
    setMode('tambah');
    setSelectedId(null);
    setNamaIndikator('');
    setError('');
    setModalForm(true);
  };

  // BUKA MODAL EDIT
  const bukaModalEdit = (item: Indikator) => {
    setMode('edit');
    setSelectedId(item.id);
    setNamaIndikator(item.nama);
    setError('');
    setModalForm(true);
  };

  // SIMPAN DATA
  const simpanIndikator = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nama = namaIndikator.trim();

    if (!nama) {
      setError('Nama indikator wajib diisi.');
      return;
    }

    const duplikat = dataIndikator.some(
      (item) =>
        item.nama.toLowerCase() === nama.toLowerCase() &&
        item.id !== selectedId,
    );

    if (duplikat) {
      setError('Indikator tersebut sudah terdaftar.');
      return;
    }

    if (mode === 'tambah') {
      const dataBaru: Indikator = {
        id: Date.now(),
        nama,
        diperbarui: formatTanggal(),
      };

      setDataIndikator((prev) => [...prev, dataBaru]);
      setCurrentPage(1);
    } else {
      setDataIndikator((prev) =>
        prev.map((item) =>
          item.id === selectedId
            ? {
                ...item,
                nama,
                diperbarui: formatTanggal(),
              }
            : item,
        ),
      );
    }

    setModalForm(false);
    setNamaIndikator('');
    setSelectedId(null);
    setError('');
  };

  // HAPUS DATA
  const hapusIndikator = () => {
    if (!hapusTarget) return;

    setDataIndikator((prev) =>
      prev.filter((item) => item.id !== hapusTarget.id),
    );

    setHapusTarget(null);
  };

  // STYLE TOMBOL MODAL
  const tombolModal =
    'inline-flex h-9 items-center justify-center gap-2 rounded-md px-4 text-[10px] font-semibold transition';

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px]">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Pengaturan Indikator
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola indikator yang digunakan dalam penilaian Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Indikator
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola indikator yang digunakan pada instrumen penilaian.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            {/* SEARCH */}
            <div className="flex h-9 w-full max-w-[520px] min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari nama indikator..."
                className="h-full min-w-0 flex-1 bg-transparent text-[11px] text-[#465670] outline-none placeholder:text-[#91A0B5]"
              />
            </div>

            {/* TOMBOL TAMBAH */}
            <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
              <button
                type="button"
                onClick={bukaModalTambah}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-3.5 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
              >
                <Plus size={14} />
                Tambah Data
              </button>
            </div>
          </div>
        </div>

        {/* CARD TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-[750px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[65px] whitespace-nowrap px-3 py-3 text-center text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    No
                  </th>
                  <th className="px-3 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    Indikator
                  </th>
                  <th className="w-[190px] whitespace-nowrap px-3 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    Diperbarui
                  </th>
                  <th className="w-[110px] whitespace-nowrap px-3 py-3 text-center text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody>
                {dataHalaman.length > 0 ? (
                  dataHalaman.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] transition last:border-b-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="whitespace-nowrap px-3 py-4 text-center text-[10px] text-[#8291A8]">
                        {nomorAwal + index}
                      </td>

                      <td className="px-3 py-4 text-[10px] font-semibold text-[#465670]">
                        {item.nama}
                      </td>

                      <td className="whitespace-nowrap px-3 py-4 text-[10px] text-[#465670]">
                        {item.diperbarui}
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={() => bukaModalEdit(item)}
                            title="Edit"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={13} />
                          </button>

                          <button
                            type="button"
                            onClick={() => setHapusTarget(item)}
                            title="Hapus"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#F5CACA] text-[#E05252] transition hover:bg-[#FFF1F1]"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-12 text-center text-[11px] text-[#8291A8]"
                    >
                      <ClipboardList
                        size={24}
                        className="mx-auto mb-2 opacity-50"
                      />
                      {search
                        ? 'Indikator tidak ditemukan.'
                        : 'Belum ada data indikator.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* FOOTER DAN PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {nomorAwal}-{nomorAkhir}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {dataFilter.length}
              </span>{' '}
              data indikator
            </p>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={halamanAktif === 1}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE7F8] text-[#52627A] transition hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-40"
                title="Halaman sebelumnya"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from(
                { length: totalHalaman },
                (_, index) => index + 1,
              ).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                    halamanAktif === page
                      ? 'bg-[#3569F6] text-white'
                      : 'border border-[#DCE7F8] text-[#52627A] hover:bg-[#EEF4FF]'
                  }`}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalHalaman, prev + 1))
                }
                disabled={halamanAktif === totalHalaman}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE7F8] text-[#52627A] transition hover:bg-[#EEF4FF] disabled:cursor-not-allowed disabled:opacity-40"
                title="Halaman selanjutnya"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* MODAL TAMBAH / EDIT */}
        {modalForm && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/45 p-3 sm:p-5">
            <div className="w-full max-w-[520px] overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
              {/* HEADER MODAL */}
              <div className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    {mode === 'tambah' ? 'Tambah Indikator' : 'Edit Indikator'}
                  </h2>
                  <p className="mt-1 text-[10px] text-[#71819B]">
                    {mode === 'tambah'
                      ? 'Tambahkan indikator baru untuk penilaian.'
                      : 'Perbarui informasi indikator penilaian.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setModalForm(false)}
                  className="rounded-md p-1.5 text-[#8291A8] transition hover:bg-[#F1F4F8]"
                >
                  <X size={17} />
                </button>
              </div>

              {/* FORM */}
              <form onSubmit={simpanIndikator}>
                <div className="px-5 py-5">
                  <label className="mb-1.5 block text-[11px] font-semibold text-[#263957]">
                    Nama Indikator
                    <span className="text-[#E05252]"> *</span>
                  </label>

                  <textarea
                    rows={3}
                    autoFocus
                    value={namaIndikator}
                    onChange={(event) => {
                      setNamaIndikator(event.target.value);
                      setError('');
                    }}
                    placeholder="Masukkan nama indikator..."
                    className="w-full rounded-md border border-[#B8CCFF] bg-[#F4F7FC] px-3 py-2.5 text-[11px] text-[#263957] outline-none transition placeholder:text-[#91A0B5] focus:border-[#3569F6] focus:bg-white"
                  />

                  {error && (
                    <p className="mt-1.5 text-[10px] text-[#E05252]">{error}</p>
                  )}
                </div>

                {/* FOOTER MODAL */}
                <div className="flex justify-end gap-2 border-t border-[#E8EEF7] bg-[#FAFBFD] px-5 py-3">
                  <button
                    type="button"
                    onClick={() => setModalForm(false)}
                    className={`${tombolModal} border border-[#DCE4F0] text-[#64748B] hover:bg-white`}
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className={`${tombolModal} bg-[#3569F6] text-white hover:bg-[#2856D9]`}
                  >
                    <Save size={13} />
                    {mode === 'tambah' ? 'Simpan Data' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL KONFIRMASI HAPUS */}
        {hapusTarget && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/45 p-3 sm:p-5">
            <div className="w-full max-w-[360px] rounded-xl border border-[#DCE5F1] bg-white p-5 shadow-2xl">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF1F1] text-[#E05252]">
                <Trash2 size={18} />
              </div>

              <h2 className="text-center text-[14px] font-bold text-[#172943]">
                Hapus Indikator?
              </h2>

              <p className="mt-2 text-center text-[11px] leading-relaxed text-[#71819B]">
                Apakah kamu yakin ingin menghapus indikator{' '}
                <span className="font-semibold text-[#52627A]">
                  {hapusTarget.nama}
                </span>
                ?
              </p>

              <div className="mt-5 flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setHapusTarget(null)}
                  className={`${tombolModal} border border-[#DCE4F0] text-[#64748B] hover:bg-[#F7F9FC]`}
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={hapusIndikator}
                  className={`${tombolModal} bg-[#E05252] text-white hover:bg-[#C94040]`}
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
