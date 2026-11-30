import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';

import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  FileText,
  Upload,
  Download,
  Check,
} from 'lucide-react';

type Instrumen = {
  id: number;
  nama: string;
  keterangan: string;
  berkas: File | null;
  namaBerkas: string;
  status: 'Aktif' | 'Tidak Aktif';
  diperbarui: string;
};

const dataAwal: Instrumen[] = [
  {
    id: 1,
    nama: 'Instrumen Penilaian Kompetensi Kepribadian dan Sosial',
    keterangan: 'Instrumen penilaian kompetensi mahasiswa.',
    berkas: null,
    namaBerkas: 'instrumen_kompetensi.pdf',
    status: 'Aktif',
    diperbarui: '10 November 2026',
  },
  {
    id: 2,
    nama: 'Instrumen Penilaian Laporan Hasil Observasi (PLP I)',
    keterangan: 'Penilaian laporan hasil observasi mahasiswa.',
    berkas: null,
    namaBerkas: 'instrumen_observasi.pdf',
    status: 'Aktif',
    diperbarui: '09 November 2026',
  },
  {
    id: 3,
    nama: 'Instrumen Penilaian Laporan Praktik Pembelajaran',
    keterangan: 'Penilaian praktik pembelajaran mahasiswa.',
    berkas: null,
    namaBerkas: 'instrumen_praktik.pdf',
    status: 'Tidak Aktif',
    diperbarui: '08 November 2026',
  },
];

const formatTanggal = () =>
  new Date().toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

export default function LokasiInstrumen() {
  const [data, setData] = useState<Instrumen[]>(dataAwal);
  const [search, setSearch] = useState('');
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [modeEdit, setModeEdit] = useState(false);
  const [idEdit, setIdEdit] = useState<number | null>(null);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState<number | null>(null);

  const [nama, setNama] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [berkas, setBerkas] = useState<File | null>(null);
  const [namaBerkasLama, setNamaBerkasLama] = useState('');
  const [status, setStatus] = useState<'Aktif' | 'Tidak Aktif'>('Aktif');
  const [pesan, setPesan] = useState('');

  const inputFileRef = useRef<HTMLInputElement>(null);

  // PENCARIAN DATA
  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return data;

    return data.filter((item) =>
      [item.nama, item.keterangan, item.status, item.namaBerkas]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [data, search]);

  // RESET FORM
  const resetForm = () => {
    setNama('');
    setKeterangan('');
    setBerkas(null);
    setNamaBerkasLama('');
    setStatus('Aktif');
    setIdEdit(null);
    setModeEdit(false);
    setPesan('');

    if (inputFileRef.current) {
      inputFileRef.current.value = '';
    }
  };

  // TAMBAH DATA
  const bukaTambah = () => {
    resetForm();
    setModalTerbuka(true);
  };

  // EDIT DATA
  const bukaEdit = (item: Instrumen) => {
    resetForm();

    setModeEdit(true);
    setIdEdit(item.id);
    setNama(item.nama);
    setKeterangan(item.keterangan);
    setBerkas(item.berkas);
    setNamaBerkasLama(item.namaBerkas);
    setStatus(item.status);

    setModalTerbuka(true);
  };

  // TUTUP MODAL
  const tutupModal = () => {
    setModalTerbuka(false);
    resetForm();
  };

  // PILIH BERKAS
  const pilihBerkas = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    if (file) {
      setBerkas(file);
    }
  };

  // SIMPAN DATA
  const simpanData = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!nama.trim() || !keterangan.trim()) {
      setPesan('Nama instrumen dan keterangan wajib diisi.');
      return;
    }

    const namaFile = berkas?.name ?? namaBerkasLama;

    if (modeEdit && idEdit !== null) {
      setData((current) =>
        current.map((item) =>
          item.id === idEdit
            ? {
                ...item,
                nama: nama.trim(),
                keterangan: keterangan.trim(),
                berkas: berkas ?? item.berkas,
                namaBerkas: namaFile,
                status,
                diperbarui: formatTanggal(),
              }
            : item,
        ),
      );
    } else {
      const itemBaru: Instrumen = {
        id: Date.now(),
        nama: nama.trim(),
        keterangan: keterangan.trim(),
        berkas,
        namaBerkas: namaFile,
        status,
        diperbarui: formatTanggal(),
      };

      setData((current) => [itemBaru, ...current]);
    }

    setModalTerbuka(false);
    resetForm();
  };

  // HAPUS DATA
  const hapusData = (id: number) => {
    setData((current) => current.filter((item) => item.id !== id));

    setKonfirmasiHapus(null);
  };

  // UNDUH BERKAS
  const unduhBerkas = (item: Instrumen) => {
    if (!item.berkas) {
      alert(`Berkas ${item.namaBerkas} belum tersedia untuk diunduh.`);
      return;
    }

    const url = URL.createObjectURL(item.berkas);
    const link = document.createElement('a');

    link.href = url;
    link.download = item.namaBerkas;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* JUDUL HALAMAN */}
      <div>
        <h1 className="text-[20px] font-bold text-[#263957]">
          Lokasi Instrumen
        </h1>

        <p className="mt-1 text-[11px] text-[#8291A8]">
          Kelola data instrumen penilaian Asistensi Mengajar.
        </p>
      </div>

      {/* CARD PENCARIAN */}
      <div className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-[13px] font-bold text-[#263957]">
            Data Instrumen
          </h2>

          <p className="mt-1 text-[10px] text-[#8291A8]">
            Cari dan kelola instrumen penilaian yang digunakan.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* SEARCH */}
          <div className="relative w-full sm:max-w-[420px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8291A8]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama instrumen atau keterangan..."
              className="h-10 w-full rounded-md border border-[#B8CCFF] bg-[#F4F7FC] pl-10 pr-3 text-[11px] text-[#263957] outline-none placeholder:text-[#91A0B5] focus:border-[#3569F6] focus:bg-white"
            />
          </div>

          {/* BUTTON TAMBAH */}
          <button
            type="button"
            onClick={bukaTambah}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]"
          >
            <Plus size={15} />
            Tambah Data
          </button>
        </div>
      </div>

      {/* TABEL DATA */}
      <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="bg-[#F4F7FC]">
                {[
                  'No',
                  'Nama Instrumen',
                  'Keterangan',
                  'Berkas',
                  'Status',
                  'Diperbarui',
                  'Aksi',
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap border-b border-[#E3EAF5] px-4 py-3 text-[9px] font-bold uppercase text-[#71819B]"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {dataFilter.length > 0 ? (
                dataFilter.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#EDF1F7] transition hover:bg-[#F9FBFF]"
                  >
                    {/* NOMOR */}
                    <td className="px-4 py-4 text-[10px] text-[#8291A8]">
                      {index + 1}
                    </td>

                    {/* NAMA INSTRUMEN */}
                    <td className="min-w-[220px] px-4 py-4 text-[10px] font-semibold text-[#263957]">
                      {item.nama}
                    </td>

                    {/* KETERANGAN */}
                    <td className="min-w-[190px] px-4 py-4 text-[10px] text-[#52627A]">
                      {item.keterangan}
                    </td>

                    {/* BERKAS */}
                    <td className="px-4 py-4">
                      {item.namaBerkas ? (
                        <button
                          type="button"
                          onClick={() => unduhBerkas(item)}
                          className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#3569F6] hover:underline"
                        >
                          <FileText size={13} />

                          <span className="max-w-[150px] truncate">
                            {item.namaBerkas}
                          </span>

                          <Download size={12} />
                        </button>
                      ) : (
                        <span className="text-[10px] text-[#A0AABD]">
                          Belum ada berkas
                        </span>
                      )}
                    </td>

                    {/* STATUS */}
                    <td className="whitespace-nowrap px-4 py-4 text-center">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-[10px] font-semibold ${
                          item.status === 'Aktif'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    {/* DIPERBARUI */}
                    <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#8291A8]">
                      {item.diperbarui}
                    </td>

                    {/* AKSI */}
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => bukaEdit(item)}
                          title="Edit"
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setKonfirmasiHapus(item.id)}
                          title="Hapus"
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#F2CACA] bg-white text-[#DC5555] transition hover:bg-[#FFF1F1]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-[11px] text-[#8291A8]"
                  >
                    Data instrumen tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER TABEL */}
        <div className="border-t border-[#EDF1F7] px-4 py-3">
          <p className="text-[10px] text-[#8291A8]">
            Menampilkan {dataFilter.length} dari {data.length} data instrumen
          </p>
        </div>
      </div>

      {/* MODAL TAMBAH DAN EDIT */}
      {modalTerbuka && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17243B]/45 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              tutupModal();
            }
          }}
        >
          <form
            onSubmit={simpanData}
            className="w-full max-w-[550px] overflow-hidden rounded-xl bg-white shadow-xl"
          >
            {/* HEADER MODAL */}
            <div className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div>
                <h2 className="text-[14px] font-bold text-[#263957]">
                  {modeEdit ? 'Edit Instrumen' : 'Tambah Instrumen'}
                </h2>

                <p className="mt-1 text-[10px] text-[#8291A8]">
                  Lengkapi informasi instrumen penilaian.
                </p>
              </div>

              <button
                type="button"
                onClick={tutupModal}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8291A8] hover:bg-[#F1F4F9]"
              >
                <X size={17} />
              </button>
            </div>

            {/* ISI FORM */}
            <div className="space-y-4 p-5">
              {/* NAMA */}
              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                  Nama Instrumen <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  value={nama}
                  onChange={(event) => setNama(event.target.value)}
                  placeholder="Masukkan nama instrumen"
                  className="h-10 w-full rounded-md border border-[#DCE5F1] px-3 text-[11px] text-[#263957] outline-none focus:border-[#3569F6]"
                  required
                />
              </div>

              {/* KETERANGAN */}
              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                  Keterangan <span className="text-red-500">*</span>
                </label>

                <textarea
                  value={keterangan}
                  onChange={(event) => setKeterangan(event.target.value)}
                  placeholder="Masukkan keterangan instrumen"
                  rows={3}
                  className="w-full resize-none rounded-md border border-[#DCE5F1] px-3 py-2.5 text-[11px] text-[#263957] outline-none focus:border-[#3569F6]"
                  required
                />
              </div>

              {/* BERKAS */}
              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                  Berkas Instrumen
                </label>

                <input
                  ref={inputFileRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                  onChange={pilihBerkas}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => inputFileRef.current?.click()}
                  className="flex min-h-11 w-full items-center gap-2 rounded-md border border-dashed border-[#B8CCFF] bg-[#F8FAFF] px-3 py-2 text-left text-[10px] text-[#52627A] transition hover:bg-[#EEF4FF]"
                >
                  <Upload size={15} className="shrink-0 text-[#3569F6]" />

                  <span className="min-w-0 flex-1 truncate">
                    {berkas?.name || namaBerkasLama || 'Pilih berkas instrumen'}
                  </span>

                  <span className="shrink-0 font-semibold text-[#3569F6]">
                    Pilih File
                  </span>
                </button>

                <p className="mt-1 text-[9px] text-[#91A0B5]">
                  Format PDF, DOC, DOCX, XLS, atau XLSX.
                </p>
              </div>

              {/* STATUS */}
              <div>
                <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
                  Status
                </label>

                <select
                  value={status}
                  onChange={(event) =>
                    setStatus(event.target.value as 'Aktif' | 'Tidak Aktif')
                  }
                  className="h-10 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#263957] outline-none focus:border-[#3569F6]"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Tidak Aktif">Tidak Aktif</option>
                </select>
              </div>

              {/* PESAN ERROR */}
              {pesan && (
                <p className="rounded-md bg-[#FFF1F1] px-3 py-2 text-[10px] text-[#C34D4D]">
                  {pesan}
                </p>
              )}
            </div>

            {/* FOOTER MODAL */}
            <div className="flex justify-end gap-2 border-t border-[#E8EEF7] px-5 py-3">
              <button
                type="button"
                onClick={tutupModal}
                className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] hover:bg-[#F4F7FC]"
              >
                Batal
              </button>

              <button
                type="submit"
                className="inline-flex h-9 items-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white hover:bg-[#2856D9]"
              >
                <Check size={13} />
                {modeEdit ? 'Simpan Perubahan' : 'Simpan Data'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      {konfirmasiHapus !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#17243B]/45 p-4">
          <div className="w-full max-w-[380px] rounded-xl bg-white p-5 shadow-xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFF1F1] text-[#DC5555]">
              <Trash2 size={18} />
            </div>

            <h2 className="mt-3 text-[13px] font-bold text-[#263957]">
              Hapus Instrumen?
            </h2>

            <p className="mt-1 text-[10px] leading-5 text-[#8291A8]">
              Data instrumen yang dihapus tidak dapat dikembalikan.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setKonfirmasiHapus(null)}
                className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] hover:bg-[#F4F7FC]"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() => hapusData(konfirmasiHapus)}
                className="h-9 rounded-md bg-[#DC5555] px-4 text-[10px] font-semibold text-white hover:bg-[#C74444]"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
