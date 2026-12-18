import {
  ArrowLeft,
  Check,
  ClipboardList,
  FileText,
  RefreshCw,
  Search,
  UserRound,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ApiError,
  logbookService,
  pendaftaranService,
} from '../../../../services';
import {
  getDummyBimbinganList,
  getUniversalDummyList,
} from '../../../../services/hybrid';
import type {
  LogBimbingan,
  MahasiswaBimbingan,
} from '../../OperatorMagang/LogbookBimbingan/dataLogbookBimbingan';

type DummyLogbookRow = {
  id: number;
  nim?: string;
  tanggal?: string;
  topik_bimbingan?: string;
  materi?: string;
  catatan?: string;
};

function formatTanggal(tanggal?: string | null) {
  if (!tanggal || typeof tanggal !== 'string') return '-';
  const datePart = tanggal.split('T')[0];
  const parts = datePart.split('-');
  if (parts.length !== 3) return datePart;
  const [tahun, bulan, hari] = parts;
  return `${hari}-${bulan}-${tahun}`;
}

export default function DetailLogbookBimbinganDosen() {
  const navigate = useNavigate();
  const { nim } = useParams<{ nim: string }>();

  const [mahasiswa, setMahasiswa] = useState<MahasiswaBimbingan | null>(null);
  const [data, setData] = useState<LogBimbingan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);

  const loadDetail = useCallback(
    async (notifyOnDone = false) => {
      if (!nim) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      try {
        const listRes = await pendaftaranService.list({
          jenis_program: 'magang',
          q: nim,
          limit: 10,
        });
        const listData =
          (listRes.data ?? []).length > 0
            ? listRes.data
            : getDummyBimbinganList('magang');
        const matched =
          listData.find((d) => d.nim_mahasiswa === nim) ||
          getDummyBimbinganList('magang').find(
            (d) => d.nim_mahasiswa === nim,
          ) ||
          listData[0];

        if (!matched) {
          setMahasiswa(null);
          setData([]);
          return;
        }

        const rawMatched = matched as typeof matched & {
          prodi?: string;
          nama_prodi?: string;
          tempat?: string;
          nama_tempat?: string;
        };

        if (matched.id < 0) {
          const dummyLogbooks = getUniversalDummyList(
            '/logbook',
          ) as DummyLogbookRow[];
          const matchedLogbooks = dummyLogbooks.filter((l) => l.nim === nim);
          const finalDummy =
            matchedLogbooks.length > 0 ? matchedLogbooks : dummyLogbooks;

          setMahasiswa({
            nama: matched.nama_mahasiswa,
            nim: matched.nim_mahasiswa,
            pembimbing: '-',
            tempatMagang: rawMatched.tempat || rawMatched.nama_tempat || '-',
            jurusan: rawMatched.prodi || rawMatched.nama_prodi || '-',
          });
          setData(
            finalDummy.map((l) => ({
              id: l.id,
              tanggal: l.tanggal || '2026-09-10',
              judul: l.topik_bimbingan || l.materi || '-',
              isi: l.catatan || '-',
            })),
          );
          if (notifyOnDone) {
            setNotification(
              'Data logbook bimbingan dummy berhasil dimuat ulang.',
            );
          }
          return;
        }

        const [detail, lbRes] = await Promise.all([
          pendaftaranService.getById(matched.id),
          logbookService.list(matched.id, { limit: 100 }),
        ]);
        setMahasiswa({
          nama: detail.mahasiswa.nama,
          nim: detail.mahasiswa.nim,
          pembimbing: detail.dosen_pembimbing?.nama || '-',
          tempatMagang: detail.tempat_program?.nama || '-',
          jurusan: detail.mahasiswa.prodi,
        });
        const lbList = Array.isArray(lbRes?.data) ? lbRes.data : [];
        const validRows = lbList
          .filter((l) => {
            const tgl = (l?.tanggal ?? '').toString().trim();
            const topik = (l?.topik_bimbingan ?? '').toString().trim();
            const catatan = (l?.catatan ?? '').toString().trim();
            return Boolean(tgl || topik || catatan);
          })
          .map((l) => ({
            id: l.id,
            tanggal: l.tanggal || '',
            judul: l.topik_bimbingan || '-',
            isi: l.catatan || '-',
          }));
        setData(validRows);
        if (notifyOnDone) {
          setNotification(
            'Data logbook bimbingan berhasil dimuat ulang dari server.',
          );
        }
      } catch (err) {
        setNotification(
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat logbook bimbingan dari server.',
        );
      } finally {
        setIsLoading(false);
      }
    },
    [nim],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadDetail(false);
  }, [loadDetail]);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data
      .filter((item) =>
        `${item.tanggal ?? ''} ${formatTanggal(item.tanggal)} ${item.judul ?? ''} ${item.isi ?? ''} ${item.file ?? ''}`
          .toLowerCase()
          .includes(keyword),
      )
      .sort((a, b) =>
        sortAsc
          ? (a.tanggal ?? '').localeCompare(b.tanggal ?? '')
          : (b.tanggal ?? '').localeCompare(a.tanggal ?? ''),
      );
  }, [data, search, sortAsc]);

  function syncData() {
    setSearch('');
    setSortAsc(true);
    void loadDetail(true);
  }

  useEffect(() => {
    if (!notification) return;

    const timer = window.setTimeout(() => {
      setNotification(null);
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [notification]);

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-6">
        <div className="w-full rounded-xl border border-[#B8CCFF] bg-white p-8 text-center">
          <p className="text-[14px] font-semibold text-[#172943]">
            Memuat data logbook bimbingan...
          </p>
        </div>
      </div>
    );
  }

  if (!mahasiswa) {
    return (
      <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-6">
        <div className="w-full rounded-xl border border-[#B8CCFF] bg-white p-8 text-center">
          <p className="text-[14px] font-semibold text-[#172943]">
            Data mahasiswa tidak ditemukan.
          </p>
          <button
            type="button"
            onClick={() => navigate('/magang/dosen/logbook-bimbingan')}
            className="mt-4 rounded-md bg-[#3569F6] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#2454D8]"
          >
            Kembali ke Logbook Bimbingan
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-6 sm:px-8 sm:py-8">
      <div className="w-full">
        <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
          <div className="w-full">
            {/* Header Navigasi Kembali */}
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
                  Detail Logbook Bimbingan
                </h1>
                <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
                  Riwayat logbook bimbingan mahasiswa selama pelaksanaan magang.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('/magang/dosen/logbook-bimbingan')}
                className="inline-flex h-9 items-center gap-2 rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] font-semibold text-[#52627A] transition hover:bg-[#EEF4FF]"
              >
                <ArrowLeft size={15} />
                Kembali
              </button>
            </div>

            {/* Section 1: Informasi Mahasiswa */}
            <section className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="mb-4 flex items-center gap-2">
                <UserRound size={17} className="text-[#3569F6]" />
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Informasi Mahasiswa
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  ['Nama', mahasiswa.nama],
                  ['NIM', mahasiswa.nim],
                  ['Pembimbing', mahasiswa.pembimbing],
                  ['Tempat Magang', mahasiswa.tempatMagang],
                  ['Jurusan', mahasiswa.jurusan],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-[10px] font-medium text-[#91A4BF]">
                      {label}
                    </p>
                    <p className="mt-1 text-[12px] font-semibold text-[#273750]">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 2: Filter Pencarian Logbook Bimbingan */}
            <section className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="mb-4 flex items-center gap-2">
                <ClipboardList size={17} className="text-[#3569F6]" />
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Daftar Logbook Bimbingan
                </h2>
              </div>

              <div className="flex w-full items-center justify-between gap-3">
                <div className="flex h-9 w-full max-w-130 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
                  <Search size={15} className="shrink-0 text-[#8EA3C0]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Cari tanggal, topik, catatan, atau file..."
                    className="w-full min-w-0 bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
                  />
                </div>

                <button
                  type="button"
                  onClick={syncData}
                  title="Sinkronisasi data"
                  aria-label="Sinkronisasi data"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#8295B0] transition hover:bg-blue-50 hover:text-[#3569F6]"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </section>

            {/* Section 3: Tabel Logbook Bimbingan */}
            <section className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-237.5 border-collapse text-left">
                  <thead>
                    <tr className="border-y border-[#DCE7F8] bg-[#F7F9FC]">
                      <th className="w-16.25 px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                        No
                      </th>
                      <th className="w-37.5 px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setSortAsc((current) => !current)}
                          className="text-[9px] font-bold uppercase tracking-wide text-[#52627A] transition hover:text-[#3569F6]"
                        >
                          Tanggal {sortAsc ? '↑' : '↓'}
                        </button>
                      </th>
                      <th className="w-62.5 px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                        Topik Bimbingan
                      </th>
                      <th className="px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                        Catatan Bimbingan
                      </th>
                      <th className="w-47.5 px-4 py-3 text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                        File Dokumentasi
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredData.map((item, index) => (
                      <tr
                        key={item.id}
                        className="border-b border-[#EDF1F7] last:border-b-0 transition hover:bg-[#FCFDFF]"
                      >
                        <td className="px-4 py-4 text-[10px] text-[#465670]">
                          {index + 1}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#465670]">
                          {formatTanggal(item.tanggal)}
                        </td>
                        <td className="px-4 py-4 text-[10px] font-semibold text-[#273750]">
                          {item.judul}
                        </td>
                        <td className="px-4 py-4 text-[10px] leading-relaxed text-[#465670]">
                          {item.isi}
                        </td>
                        <td className="whitespace-nowrap px-4 py-4">
                          {item.file ? (
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-[#3569F6]">
                              <FileText size={13} />
                              {item.file}
                            </span>
                          ) : (
                            <span className="text-[10px] text-[#8A99B0]">
                              -
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}

                    {filteredData.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-12 text-center text-[11px] text-[#91A0B5]"
                        >
                          Belum ada data logbook bimbingan yang dicatat.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Notifikasi Sinkronisasi */}
          {notification && (
            <div
              role="status"
              aria-live="polite"
              className="fixed right-5 top-5 z-100 flex w-81.5 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-[0_8px_24px_rgba(15,23,42,0.12)]"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Check size={19} />
              </span>

              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-[#172943]">
                  Sinkronisasi
                </p>
                <p className="mt-1 text-[11px] leading-4 text-[#71819B]">
                  {notification}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setNotification(null)}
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
