import { useState, useMemo, useEffect } from 'react';
import {
  AlertCircle,
  Search,
  School,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
  Lock,
} from 'lucide-react';
import { pendaftaranService, spdService } from '../../../../services';

interface BookingRow {
  id: number;
  kelompok: string;
  sekolah: string;
  namaDosen: string;
  tanggal: string;
  status: string;
}

export default function BookingSPD() {
  const [searchTerm, setSearchTerm] = useState('');
  const [limit, setLimit] = useState<number | 'all'>(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [dosenKelompok, setDosenKelompok] = useState<
    Array<{ id: string; nama: string; status: string }>
  >([]);
  const [sekolahKelompok, setSekolahKelompok] = useState<
    Array<{ id: string; nama: string; status: string }>
  >([]);

  // Table bookings
  const [bookingList, setBookingList] = useState<BookingRow[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        const [spdRes, daftarRes] = await Promise.all([
          spdService.list({ limit: 100 }),
          pendaftaranService.list({ jenis_program: 'asistensi_mengajar', limit: 50 }),
        ]);
        const amSpd = spdRes.data.filter(
          (s) => s.jenis_program === 'asistensi_mengajar',
        );
        const targetSpd = amSpd.length > 0 ? amSpd : spdRes.data;
        setBookingList(
          targetSpd.map((s) => ({
            id: s.id,
            kelompok: s.nama_mahasiswa
              ? `${s.nama_mahasiswa} (${s.nim_mahasiswa})`
              : '-',
            sekolah: s.tujuan || '-',
            namaDosen: s.nama_dosen || '-',
            tanggal: s.tanggal_berangkat ? s.tanggal_berangkat.slice(0, 10) : '-',
            status: s.file_url ? 'Disetujui' : 'Menunggu Penerbitan',
          })),
        );
        const details = await Promise.all(
          daftarRes.data.slice(0, 10).map((d) =>
            pendaftaranService.getById(d.id).catch(() => null),
          ),
        );
        const dosenMap = new Map<string, string>();
        const sekolahMap = new Map<string, string>();
        details.forEach((d) => {
          if (d?.dosen_pembimbing) {
            dosenMap.set(
              String(d.dosen_pembimbing.id),
              d.dosen_pembimbing.nama,
            );
          }
          if (d?.tempat_program) {
            sekolahMap.set(
              String(d.tempat_program.id),
              d.tempat_program.nama,
            );
          }
        });
        setDosenKelompok(
          Array.from(dosenMap.entries()).map(([id, nama]) => ({
            id,
            nama,
            status: 'Terdaftar',
          })),
        );
        setSekolahKelompok(
          Array.from(sekolahMap.entries()).map(([id, nama]) => ({
            id,
            nama,
            status: 'Terdaftar',
          })),
        );
      } catch {
        setBookingList([]);
      }
    })();
  }, []);

  const filteredBookings = useMemo(() => {
    const q = searchTerm.toLowerCase();
    return bookingList.filter(
      (b) =>
        (b.kelompok ?? '').toLowerCase().includes(q) ||
        (b.sekolah ?? '').toLowerCase().includes(q) ||
        (b.namaDosen ?? '').toLowerCase().includes(q)
    );
  }, [bookingList, searchTerm]);

  const totalPages =
    limit === 'all'
      ? 1
      : Math.max(1, Math.ceil(filteredBookings.length / (limit as number)));

  return (
    <div className="min-h-screen bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN (Di Luar Card) */}
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
              Booking Surat Perjalanan Dinas
            </h1>
          </div>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Informasi dan pengajuan booking Surat Perjalanan Dinas (SPD) pembimbingan Asistensi Mengajar.
          </p>
        </div>

        {/* Alert Banner: Closed */}
        <div className="mb-5 flex items-start gap-3 rounded-[10px] border border-rose-200 bg-rose-50/80 p-4 text-rose-800 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <AlertCircle size={17} className="shrink-0 text-rose-600 mt-0.5" />
          <div className="text-[11px] leading-relaxed">
            <span className="font-bold">Periode Booking Ditutup: </span>
            Periode booking Surat Perjalanan Dinas Asistensi Mengajar telah ditutup pada:{' '}
            <strong className="font-extrabold text-rose-900">
              17 Oktober 2026 Pukul 23:59:59
            </strong>
            . Anda tidak dapat membuat permohonan booking baru untuk periode ini.
          </div>
        </div>

        {/* 2 Card Sections: Daftar Dosen & Daftar Sekolah Kelompok */}
        <div className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Card 1: Daftar Dosen Kelompok */}
          <div className="rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)] sm:p-5">
            <div className="mb-3 flex items-center justify-between border-b border-[#DCE7F8] pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#E7F0FC] text-[#3569F6]">
                  <GraduationCap size={15} />
                </div>
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Daftar Dosen Kelompok 34
                </h2>
              </div>
              <span className="rounded-full bg-[#E7F0FC] px-2 py-0.5 text-[9px] font-semibold text-[#3569F6]">
                {dosenKelompok.length} Dosen
              </span>
            </div>

            <div className="space-y-2">
              {dosenKelompok.map((dosen) => (
                <div
                  key={dosen.id}
                  className="flex items-center justify-between rounded-md border border-[#DCE7F8] bg-[#FAFBFF] px-3 py-2 text-[11px]"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    <span className="font-medium text-[#172943]">{dosen.nama}</span>
                  </div>
                  <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-semibold text-amber-700">
                    {dosen.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Daftar Sekolah Kelompok */}
          <div className="rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)] sm:p-5">
            <div className="mb-3 flex items-center justify-between border-b border-[#DCE7F8] pb-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#E7F0FC] text-emerald-600">
                  <School size={15} />
                </div>
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Daftar Sekolah Kelompok 34
                </h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-semibold text-emerald-700">
                {sekolahKelompok.length} Sekolah
              </span>
            </div>

            <div className="space-y-2">
              {sekolahKelompok.map((sekolah) => (
                <div
                  key={sekolah.id}
                  className="flex items-center justify-between rounded-md border border-[#DCE7F8] bg-[#FAFBFF] px-3 py-2 text-[11px]"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-1.5 w-1.5 rounded-full bg-[#8EA3C0]" />
                    <span className="font-medium text-[#172943]">{sekolah.nama}</span>
                  </div>
                  <span className="inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-slate-600">
                    {sekolah.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CARD PENCARIAN DAN KONTROL */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          {/* HEADER CARD */}
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Pencarian Booking SPD
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari riwayat pendaftaran booking surat perjalanan dinas kelompok bimbingan.
            </p>
          </div>

          {/* SEARCH DAN TOMBOL */}
          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex h-9 w-full max-w-[520px] min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari data booking..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <div className="flex items-center gap-2 sm:ml-auto">
              <button
                type="button"
                disabled
                className="flex items-center justify-center rounded-md border border-[#B8CCFF] bg-slate-100 text-slate-400 cursor-not-allowed inline-flex h-8 gap-1.5 whitespace-nowrap px-3 text-[11px] font-semibold"
                title="Periode booking telah ditutup"
              >
                <Lock size={14} />
                Tambah Booking (Ditutup)
              </button>

              <div className="flex items-center gap-2 text-[11px] text-[#71819B]">
                <select
                  value={limit}
                  onChange={(e) => {
                    setLimit(
                      e.target.value === 'all' ? 'all' : Number(e.target.value)
                    );
                    setCurrentPage(1);
                  }}
                  className="h-8 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[11px] font-medium text-[#34445E] outline-none"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value="all">Semua</option>
                </select>
                <span>data</span>
              </div>
            </div>
          </div>
        </div>

        {/* CARD TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#DCE7F8] bg-[#EEF4FF] text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  <th className="w-14 px-4 py-3 text-center">No</th>
                  <th className="w-32 px-4 py-3">Kelompok</th>
                  <th className="px-4 py-3">Sekolah</th>
                  <th className="px-4 py-3">Nama Dosen</th>
                  <th className="w-36 px-4 py-3">Tanggal</th>
                  <th className="w-24 px-4 py-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredBookings.length > 0 ? (
                  filteredBookings.map((b, idx) => (
                    <tr
                      key={b.id}
                      className="border-t border-[#DCE7F8] text-[10px] text-[#465670] transition hover:bg-[#FAFBFF]"
                    >
                      <td className="px-4 py-3 text-center font-medium text-[#71819B]">
                        {idx + 1}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#3569F6]">
                        {b.kelompok}
                      </td>
                      <td className="px-4 py-3 text-[#172943]">{b.sekolah}</td>
                      <td className="px-4 py-3 font-semibold text-[#172943]">
                        {b.namaDosen}
                      </td>
                      <td className="px-4 py-3 text-[#71819B]">{b.tanggal}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[9px] font-semibold text-slate-600">
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-[11px] text-[#71819B]"
                    >
                      Belum ada data booking SPD untuk periode aktif ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Bar */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-[#DCE7F8] px-4 py-3 sm:flex-row text-[11px] text-[#71819B]">
            <div>
              Menampilkan{' '}
              <span className="font-semibold text-[#172943]">
                {filteredBookings.length}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#172943]">
                {filteredBookings.length}
              </span>{' '}
              data
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#52627A] disabled:opacity-40 hover:bg-[#EEF4FF] transition"
              >
                <ChevronLeft size={13} />
              </button>
              {Array.from({ length: totalPages }).map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrentPage(i + 1)}
                  className={`flex h-7 w-7 items-center justify-center rounded-md text-[11px] font-semibold transition ${
                    currentPage === i + 1
                      ? 'bg-[#3569F6] text-white'
                      : 'border border-[#B8CCFF] text-[#52627A] hover:bg-[#EEF4FF]'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#B8CCFF] text-[#52627A] disabled:opacity-40 hover:bg-[#EEF4FF] transition"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
