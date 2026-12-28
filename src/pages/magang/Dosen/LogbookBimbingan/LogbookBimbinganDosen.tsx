import {
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SuggestionInput from '../../../../components/common/SuggestionInput';
import {
  ApiError,
  logbookService,
  pendaftaranService,
} from '../../../../services';
import { getDummyBimbinganList } from '../../../../services/hybrid';
import type { MahasiswaBimbingan } from '../../OperatorMagang/LogbookBimbingan/dataLogbookBimbingan';

type DosenLogbookRow = MahasiswaBimbingan & { id?: number };

export default function LogbookBimbinganDosen() {
  const navigate = useNavigate();

  const [rows, setRows] = useState<DosenLogbookRow[]>([]);
  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [noticeType, setNoticeType] = useState<'success' | 'error'>('success');
  const [currentPage, setCurrentPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formPendaftaranId, setFormPendaftaranId] = useState<number>(0);
  const [formNamaMahasiswa, setFormNamaMahasiswa] = useState('');
  const [studentDropdownOpen, setStudentDropdownOpen] = useState(false);
  const [formTanggal, setFormTanggal] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [formTopik, setFormTopik] = useState('');
  const [formCatatan, setFormCatatan] = useState('');
  const [formBerikutnya, setFormBerikutnya] = useState('');
  const PAGE_SIZE = 10;

  const showNotice = useCallback(
    (message: string, type: 'success' | 'error' = 'success') => {
      setNoticeType(type);
      setNotice(message);
    },
    [],
  );

  const fetchList = useCallback(
    async (notifyOnDone = false) => {
      try {
        const res = await pendaftaranService.list({
          jenis_program: 'magang',
          limit: 100,
        });
        const listData = res.data ?? [];
        const sourceList =
          listData.length > 0 ? listData : getDummyBimbinganList('magang');
        const details = await Promise.all(
          sourceList.map((item) =>
            item.id > 0
              ? pendaftaranService.getById(item.id).catch(() => null)
              : Promise.resolve(null),
          ),
        );
        setRows(
          sourceList.map((item, idx) => {
            const det = details[idx];
            const rawItem = item as typeof item & {
              prodi?: string;
              nama_prodi?: string;
              tempat?: string;
              nama_tempat?: string;
            };
            return {
              id: item.id,
              nama: det?.mahasiswa.nama || item.nama_mahasiswa,
              nim: det?.mahasiswa.nim || item.nim_mahasiswa,
              pembimbing: det?.dosen_pembimbing?.nama || '-',
              tempatMagang:
                det?.tempat_program?.nama ||
                rawItem.tempat ||
                rawItem.nama_tempat ||
                '-',
              jurusan:
                det?.mahasiswa.prodi ||
                rawItem.prodi ||
                rawItem.nama_prodi ||
                '-',
            };
          }),
        );
        if (notifyOnDone) {
          showNotice(
            'Data logbook bimbingan berhasil dimuat ulang dari server.',
            'success',
          );
        }
      } catch (err) {
        showNotice(
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat daftar mahasiswa bimbingan dari server.',
          'error',
        );
      }
    },
    [showNotice],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchList(false);
  }, [fetchList]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return rows.filter((item) =>
      `${item.nama} ${item.nim} ${item.pembimbing} ${item.tempatMagang} ${item.jurusan}`
        .toLowerCase()
        .includes(keyword),
    );
  }, [rows, search]);

  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => {
      setNotice(null);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [notice]);

  function resetSearch() {
    setSearch('');
    void fetchList(true);
  }

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedData = filteredData.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const selectableStudents = useMemo(
    () => rows.filter((r) => (r.id ?? 0) > 0),
    [rows],
  );

  const matchedStudentSuggestions = useMemo(() => {
    const q = formNamaMahasiswa.trim().toLowerCase();
    if (!q) return selectableStudents;
    return selectableStudents.filter((r) => r.nama.toLowerCase().includes(q));
  }, [selectableStudents, formNamaMahasiswa]);

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="w-full">
        <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
          <div className="w-full">
            {/* Header Halaman */}
            <header className="mb-5">
              <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
                Logbook Bimbingan
              </h1>
              <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
                Kelola dan pantau riwayat logbook bimbingan mahasiswa selama
                program magang.
              </p>
            </header>

            {/* Card 1: Pencarian */}
            <section className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="px-4 pb-3 pt-4 sm:px-5">
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Data Logbook Bimbingan
                </h2>

                <p className="mt-1 text-[11px] text-[#71819B]">
                  Daftar mahasiswa magang beserta pembimbing dan riwayat logbook
                  bimbingan.
                </p>
              </div>

              <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex h-9 min-w-0 max-w-130 flex-1 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
                  <Search size={15} className="shrink-0 text-[#8EA3C0]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari nama mahasiswa, NIM, pembimbing, atau tempat magang..."
                    className="w-full min-w-0 bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
                  />
                </div>

                <div className="flex shrink-0 items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormPendaftaranId(0);
                      setFormNamaMahasiswa('');
                      setStudentDropdownOpen(false);
                      setFormTopik('');
                      setFormCatatan('');
                      setFormBerikutnya('');
                      setAddOpen(true);
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
                  >
                    <Plus size={14} />
                    Tambah Logbook
                  </button>
                  <button
                    type="button"
                    onClick={resetSearch}
                    title="Sinkronisasi data"
                    aria-label="Sinkronisasi data"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>
            </section>

            {/* Card 2: Tabel Logbook Bimbingan */}
            <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-237.5 border-collapse text-left">
                  <thead>
                    <tr className="border-y border-[#DCE7F8] bg-[#F7F9FC]">
                      {[
                        'No',
                        'Nama',
                        'NIM',
                        'Pembimbing',
                        'Tempat Magang',
                        'Jurusan',
                        'Aksi',
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="whitespace-nowrap px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedData.map((item, index) => (
                      <tr
                        key={item.nim}
                        className="border-b border-[#EDF1F7] last:border-b-0 transition hover:bg-[#FCFDFF]"
                      >
                        <td className="px-4 py-4 text-[10px] text-[#465670]">
                          {(safePage - 1) * PAGE_SIZE + index + 1}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-[10px] font-semibold text-[#273750]">
                          {item.nama}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#465670]">
                          {item.nim}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#465670]">
                          {item.pembimbing}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#465670]">
                          {item.tempatMagang}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#465670]">
                          {item.jurusan}
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/magang/dosen/logbook-bimbingan/${item.nim}`,
                              )
                            }
                            className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                          >
                            <ClipboardList size={13} />
                            Detail Logbook Bimbingan
                          </button>
                        </td>
                      </tr>
                    ))}

                    {filteredData.length === 0 && (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                        >
                          Data mahasiswa tidak ditemukan.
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
                    {filteredData.length > 0
                      ? (safePage - 1) * PAGE_SIZE + 1
                      : 0}
                    {'–'}
                    {Math.min(safePage * PAGE_SIZE, filteredData.length)}
                  </span>{' '}
                  dari{' '}
                  <span className="font-semibold text-[#52627A]">
                    {filteredData.length}
                  </span>{' '}
                  mahasiswa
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
            </section>
          </div>

          {/* Modal Tambah Logbook */}
          {addOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
              <div className="w-full max-w-md rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-xl">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[#172943]">
                    Tambah Logbook Bimbingan
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setStudentDropdownOpen(false);
                      setAddOpen(false);
                    }}
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X size={16} />
                  </button>
                </div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!formTopik.trim() || !formTanggal) return;

                    const namaClean = formNamaMahasiswa.trim();
                    if (!namaClean) {
                      showNotice('Nama mahasiswa wajib diisi.', 'error');
                      return;
                    }

                    const matched = selectableStudents.find(
                      (r) => r.nama.toLowerCase() === namaClean.toLowerCase(),
                    );

                    const targetPendaftaranId =
                      matched?.id ?? formPendaftaranId;

                    if (!targetPendaftaranId || targetPendaftaranId <= 0) {
                      showNotice(
                        `Gagal menyimpan: "${namaClean}" belum terdaftar di pendaftaran magang aktif. Backend mewajibkan ID pendaftaran yang valid.`,
                        'error',
                      );
                      return;
                    }

                    setSaving(true);
                    try {
                      await logbookService.create(targetPendaftaranId, {
                        tanggal: formTanggal,
                        topik_bimbingan: formTopik.trim(),
                        catatan: formCatatan.trim() || undefined,
                        pertemuan_berikutnya: formBerikutnya || undefined,
                      });
                      setStudentDropdownOpen(false);
                      setAddOpen(false);
                      showNotice(
                        'Logbook bimbingan berhasil ditambahkan.',
                        'success',
                      );
                    } catch (err) {
                      showNotice(
                        err instanceof ApiError
                          ? err.message
                          : 'Gagal menyimpan logbook bimbingan.',
                        'error',
                      );
                    } finally {
                      setSaving(false);
                    }
                  }}
                  className="space-y-3"
                >
                  <div className="relative">
                    <label className="text-[11px] font-semibold text-[#354760]">
                      Nama Mahasiswa
                    </label>
                    <input
                      type="text"
                      value={formNamaMahasiswa}
                      onFocus={() => setStudentDropdownOpen(true)}
                      onBlur={() => {
                        window.setTimeout(
                          () => setStudentDropdownOpen(false),
                          150,
                        );
                      }}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormNamaMahasiswa(val);
                        setStudentDropdownOpen(true);
                        const match = selectableStudents.find(
                          (r) =>
                            r.nama.toLowerCase() === val.trim().toLowerCase(),
                        );
                        setFormPendaftaranId(match?.id ?? 0);
                      }}
                      placeholder="Ketik nama mahasiswa..."
                      required
                      className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                    />
                    <p className="mt-1 text-[10px] text-[#71819B]">
                      Pilih mahasiswa dari daftar yang muncul agar terhubung ke
                      ID pendaftaran aktif di server.
                    </p>
                    {studentDropdownOpen &&
                      matchedStudentSuggestions.length > 0 && (
                        <div className="absolute left-0 right-0 top-[62px] z-20 max-h-44 overflow-y-auto rounded-md border border-[#B8CCFF] bg-white shadow-lg">
                          {matchedStudentSuggestions.map((student) => (
                            <button
                              key={student.id ?? student.nama}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setFormNamaMahasiswa(student.nama);
                                setFormPendaftaranId(student.id ?? 0);
                                setStudentDropdownOpen(false);
                              }}
                              className="flex w-full items-center justify-between px-3 py-2 text-left text-[12px] text-[#273750] hover:bg-[#EEF4FF]"
                            >
                              <span className="font-medium">
                                {student.nama}
                              </span>
                              {formPendaftaranId === student.id && (
                                <Check size={13} className="text-[#3569F6]" />
                              )}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#354760]">
                      Tanggal Bimbingan
                    </label>
                    <input
                      type="date"
                      value={formTanggal}
                      onChange={(e) => setFormTanggal(e.target.value)}
                      required
                      className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#354760]">
                      Topik Bimbingan
                    </label>
                    <SuggestionInput
                      value={formTopik}
                      onChange={setFormTopik}
                      suggestions={[
                        'Review Proposal & Rencana Kerja',
                        'Monitoring Pelaksanaan Mingguan',
                        'Evaluasi Jurnal Harian',
                        'Bimbingan Laporan Akhir',
                      ]}
                      placeholder="Ketik topik bimbingan..."
                      required
                      className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#354760]">
                      Catatan
                    </label>
                    <textarea
                      value={formCatatan}
                      onChange={(e) => setFormCatatan(e.target.value)}
                      rows={2}
                      placeholder="Catatan hasil bimbingan (opsional)..."
                      className="mt-1 w-full rounded-md border border-[#B8CCFF] bg-white p-2.5 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-[#354760]">
                      Pertemuan Berikutnya (Opsional)
                    </label>
                    <input
                      type="date"
                      value={formBerikutnya}
                      onChange={(e) => setFormBerikutnya(e.target.value)}
                      className="mt-1 h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[12px] text-[#354760] outline-none focus:border-[#3569F6]"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setStudentDropdownOpen(false);
                        setAddOpen(false);
                      }}
                      className="h-9 rounded-md border border-[#B8CCFF] bg-white px-4 text-[11px] font-medium text-[#52627A] hover:bg-[#EEF4FF]"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white hover:bg-[#2857E4] disabled:opacity-50"
                    >
                      <Check size={14} />
                      {saving ? 'Menyimpan...' : 'Simpan'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Notifikasi Sinkronisasi / Error */}
          {notice && (
            <div
              role="status"
              aria-live="polite"
              className={`fixed right-5 top-5 z-100 flex w-81.5 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)] ${
                noticeType === 'error'
                  ? 'border-rose-200'
                  : 'border-emerald-200'
              }`}
            >
              <span
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  noticeType === 'error'
                    ? 'bg-rose-50 text-rose-600'
                    : 'bg-emerald-50 text-emerald-600'
                }`}
              >
                {noticeType === 'error' ? <X size={19} /> : <Check size={19} />}
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-[#172943]">
                  {noticeType === 'error' ? 'Gagal Menyimpan' : 'Berhasil'}
                </p>
                <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
                  {notice}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Tutup notifikasi"
                className="shrink-0 rounded p-0.5 text-slate-400 hover:bg-slate-100"
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
