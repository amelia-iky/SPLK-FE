import {
  Activity,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Globe,
  Monitor,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ApiError, logaktivitasService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

type ActivityItem = {
  id: number;
  tanggal: string;
  role: string;
  identitas: string;
  menu: string;
  keterangan: string;
  url: string;
  tipeAksi: string;
  ip: string;
  agent: string;
  data: { field: string; value: string }[];
};

const dataAwalLogs: ActivityItem[] = [
  {
    id: 1,
    tanggal: '2026-12-18 09:15:00',
    role: 'operator',
    identitas: 'Operator AM',
    menu: 'Pengumuman Asistensi Mengajar',
    keterangan: 'Memperbarui daftar pengumuman (Berhasil)',
    url: '/api/v1/log-aktivitas',
    tipeAksi: '200',
    ip: '127.0.0.1',
    agent: 'Mozilla/5.0',
    data: [
      { field: 'id_user', value: '1' },
      { field: 'nama_user', value: 'Operator AM' },
      { field: 'action', value: 'Pengumuman Asistensi Mengajar' },
      { field: 'status', value: 'sukses' },
    ],
  },
];

const mapLogToActivity = (log: {
  id: number;
  id_user: number;
  nama_user: string;
  ip_user?: string | null;
  agent_browser?: string | null;
  action: string;
  status: boolean;
  created_at: string;
}): ActivityItem => ({
  id: log.id,
  tanggal: log.created_at ? log.created_at.replace('T', ' ').slice(0, 19) : '-',
  role: 'user',
  identitas: log.nama_user || `User #${log.id_user}`,
  menu: log.action,
  keterangan: `${log.action} (${log.status ? 'Berhasil' : 'Gagal'})`,
  url: '/api/v1/log-aktivitas',
  tipeAksi: log.status ? '200' : '400',
  ip: log.ip_user || '-',
  agent: log.agent_browser || '-',
  data: [
    { field: 'id_user', value: String(log.id_user) },
    { field: 'nama_user', value: log.nama_user },
    { field: 'action', value: log.action },
    { field: 'status', value: log.status ? 'sukses' : 'gagal' },
    { field: 'created_at', value: log.created_at },
  ],
});

export default function LogActivity() {
  const [data, setData] = useState<ActivityItem[]>([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedActivity, setSelectedActivity] = useState<ActivityItem | null>(
    null,
  );
  const [syncing, setSyncing] = useState(false);
  const [notice, setNotice] = useState('');

  const loadLogs = useCallback(
    async (notifyOnDone = false, isActive?: () => boolean) => {
      setSyncing(true);
      try {
        const res = await logaktivitasService.list({ limit: 100 });
        if (isActive && !isActive()) return;

        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length === 0) {
          setData(dataAwalLogs);
          setDummyFallbackStatus(
            true,
            'Menampilkan data contoh FE karena log aktivitas di BE masih kosong.',
          );
        } else {
          setData(list.map(mapLogToActivity));
          setDummyFallbackStatus(false);
        }

        if (notifyOnDone) {
          setNotice('Data log aktivitas berhasil diperbarui dari server.');
        }
      } catch (err) {
        if (isActive && !isActive()) return;
        setData(dataAwalLogs);
        setDummyFallbackStatus(
          true,
          'Menampilkan data contoh FE karena gagal memuat log aktivitas dari BE.',
        );
        if (notifyOnDone) {
          setNotice(
            err instanceof ApiError
              ? err.message
              : 'Gagal memuat log aktivitas dari server.',
          );
        }
      } finally {
        if (!isActive || isActive()) {
          setSyncing(false);
        }
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;

    const run = async () => {
      setSyncing(true);
      try {
        const res = await logaktivitasService.list({ limit: 100 });
        if (!active) return;

        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length === 0) {
          setData(dataAwalLogs);
          setDummyFallbackStatus(
            true,
            'Menampilkan data contoh FE karena log aktivitas di BE masih kosong.',
          );
        } else {
          setData(list.map(mapLogToActivity));
          setDummyFallbackStatus(false);
        }
      } catch {
        if (!active) return;
        setData(dataAwalLogs);
        setDummyFallbackStatus(
          true,
          'Menampilkan data contoh FE karena gagal memuat log aktivitas dari BE.',
        );
      } finally {
        if (active) setSyncing(false);
      }
    };

    void run();

    return () => {
      active = false;
      setDummyFallbackStatus(false);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const pageSize = 10;

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return data.filter((item) =>
      [
        item.tanggal,
        item.role,
        item.identitas,
        item.menu,
        item.keterangan,
        item.url,
        item.ip,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [data, search]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleData = filteredData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );

  function handleRefresh() {
    if (syncing) return;
    setSearch('');
    setPage(1);
    void loadLogs(true);
  }

  async function openDetail(item: ActivityItem) {
    setSelectedActivity(item);
    try {
      const detail = await logaktivitasService.getById(item.id);
      setSelectedActivity(mapLogToActivity(detail));
    } catch {
      // Tetap tampilkan ringkasan item jika gagal memuat ulang detail
    }
  }

  function closeDetail() {
    setSelectedActivity(null);
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Log Activity
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Riwayat aktivitas pengguna dalam sistem Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PENCARIAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Data Log Aktivitas
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Daftar riwayat aktivitas pengguna yang tercatat dalam sistem.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex h-9 w-full max-w-130 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Cari tanggal, role, identitas, atau menu..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleRefresh}
                disabled={syncing}
                title="Refresh data"
                aria-label="Refresh data"
                className="flex h-9 w-9 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:opacity-60"
              >
                <RefreshCw
                  size={15}
                  className={syncing ? 'animate-spin' : ''}
                />
              </button>
            </div>
          </div>
        </div>

        {/* NOTIFIKASI */}
        {notice && (
          <div
            role="status"
            className="fixed right-5 top-5 z-80 flex w-81.5 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-[#24334D]">
                Berhasil
              </p>
              <p className="mt-1 text-[11px] text-[#71819B]">{notice}</p>
            </div>

            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Tutup notifikasi"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* CARD TABEL */}
        <div className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-1 border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Riwayat Aktivitas
            </h2>
            <p className="text-[11px] text-[#71819B]">
              Informasi aktivitas dan tindakan yang dilakukan oleh pengguna.
            </p>
          </div>

          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-262.5 border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[5%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    NO
                  </th>
                  <th className="w-[17%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    TANGGAL
                  </th>
                  <th className="w-[12%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    ROLE
                  </th>
                  <th className="w-[15%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    IDENTITAS
                  </th>
                  <th className="w-[17%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    MENU
                  </th>
                  <th className="w-[23%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    KETERANGAN
                  </th>
                  <th className="w-[11%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {visibleData.length > 0 ? (
                  visibleData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                    >
                      <td className="px-3 py-4 text-center text-[10px] text-[#465670]">
                        {(safePage - 1) * pageSize + index + 1}
                      </td>

                      <td className="px-3 py-4 text-[10px] leading-5 text-[#465670]">
                        {item.tanggal}
                      </td>

                      <td className="px-3 py-4">
                        <span className="inline-flex rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold capitalize text-[#3569F6]">
                          {item.role}
                        </span>
                      </td>

                      <td className="px-3 py-4 text-[10px] font-semibold text-[#273750]">
                        {item.identitas}
                      </td>

                      <td className="px-3 py-4 text-[10px] leading-5 text-[#465670]">
                        {item.menu}
                      </td>

                      <td className="px-3 py-4 text-[10px] leading-5 text-[#465670]">
                        {item.keterangan}
                      </td>

                      <td className="px-3 py-3 text-center">
                        <button
                          type="button"
                          onClick={() => void openDetail(item)}
                          title="Lihat detail aktivitas"
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                        >
                          <Eye size={13} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <div className="mx-auto flex max-w-75 flex-col items-center">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3569F6]">
                          <Activity size={22} />
                        </div>
                        <p className="text-[11px] font-semibold text-[#52627A]">
                          Tidak ada aktivitas ditemukan
                        </p>
                        <p className="mt-1 text-[10px] text-[#91A0B5]">
                          Coba gunakan kata kunci pencarian lainnya.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredData.length > 0 ? (safePage - 1) * pageSize + 1 : 0}–
                {Math.min(safePage * pageSize, filteredData.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredData.length}
              </span>{' '}
              data
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold ${
                      safePage === number
                        ? 'bg-[#3569F6] text-white'
                        : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                    }`}
                  >
                    {number}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DETAIL AKTIVITAS */}
      {selectedActivity && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetail();
            }
          }}
        >
          <div className="flex max-h-[92vh] w-full max-w-212.5 flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-[#E8EEF7] bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <FileText size={18} />
                </div>

                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    Detail Aktivitas
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#8291A8]">
                    Informasi lengkap riwayat aktivitas pengguna.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDetail}
                aria-label="Tutup modal"
                className="rounded-md p-1.5 text-[#8291A8] hover:bg-slate-100 hover:text-[#172943]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
              <div className="mb-5">
                <div className="mb-3 flex items-center gap-2">
                  <Activity size={15} className="text-[#3569F6]" />
                  <h3 className="text-[12px] font-bold text-[#273750]">
                    Informasi Aktivitas
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                      Tanggal
                    </p>
                    <p className="text-[11px] font-medium text-[#273750]">
                      {selectedActivity.tanggal}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                      Role
                    </p>
                    <span className="inline-flex rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold capitalize text-[#3569F6]">
                      {selectedActivity.role}
                    </span>
                  </div>

                  <div>
                    <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                      Identitas
                    </p>
                    <p className="text-[11px] font-medium text-[#273750]">
                      {selectedActivity.identitas}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                      Menu
                    </p>
                    <p className="text-[11px] font-medium text-[#273750]">
                      {selectedActivity.menu}
                    </p>
                  </div>

                  <div>
                    <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                      Aksi
                    </p>
                    <p className="text-[11px] font-medium text-[#273750]">
                      {selectedActivity.keterangan}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-5">
                <div className="mb-3 flex items-center gap-2">
                  <Globe size={15} className="text-[#3569F6]" />
                  <h3 className="text-[12px] font-bold text-[#273750]">
                    Informasi Teknis
                  </h3>
                </div>

                <div className="overflow-hidden rounded-lg border border-[#DCE7F8]">
                  <div className="grid grid-cols-1 divide-y divide-[#EDF1F7] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                    <div className="p-3.5">
                      <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                        Tipe Aksi
                      </p>
                      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-600">
                        {selectedActivity.tipeAksi}
                      </span>
                    </div>

                    <div className="p-3.5">
                      <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                        IP Address
                      </p>
                      <p className="text-[11px] font-medium text-[#273750]">
                        {selectedActivity.ip}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-[#EDF1F7] p-3.5">
                    <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                      URL
                    </p>
                    <p className="break-all text-[10px] leading-5 text-[#3569F6]">
                      {selectedActivity.url}
                    </p>
                  </div>

                  <div className="border-t border-[#EDF1F7] p-3.5">
                    <p className="mb-1 text-[10px] font-semibold text-[#8291A8]">
                      Agent
                    </p>
                    <p className="break-all text-[10px] leading-5 text-[#465670]">
                      {selectedActivity.agent}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Monitor size={15} className="text-[#3569F6]" />
                  <div>
                    <h3 className="text-[12px] font-bold text-[#273750]">
                      Data
                    </h3>
                    <p className="mt-0.5 text-[10px] text-[#8291A8]">
                      Detail field dan data yang dikirim saat aktivitas
                      dilakukan.
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden rounded-lg border border-[#B8CCFF]">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-112.5 border-collapse text-left">
                      <thead>
                        <tr className="border-b border-[#DCE7F8] bg-[#EEF4FF]">
                          <th className="w-[35%] px-4 py-3 text-right text-[10px] font-bold text-[#52627A]">
                            FIELD
                          </th>
                          <th className="px-4 py-3 text-left text-[10px] font-bold text-[#52627A]">
                            DATA
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {selectedActivity.data.map((item, index) => (
                          <tr
                            key={index}
                            className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                          >
                            <td className="break-all px-4 py-3 text-right text-[10px] font-semibold text-[#52627A]">
                              {item.field}
                            </td>
                            <td className="break-all px-4 py-3 text-[10px] leading-5 text-[#465670]">
                              {item.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 justify-end border-t border-[#E8EEF7] bg-white px-5 py-4">
              <button
                type="button"
                onClick={closeDetail}
                className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
