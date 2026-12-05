import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Trash2,
  CheckCircle2,
  XCircle,
  MapPin,
  ClipboardList,
  Download,
} from 'lucide-react';
import { pendaftaranService } from '../../../../services';

type Peserta = {
  id: number;
  nim: string;
  nama: string;
  prodi: string;
  sekolah: string;
  pemetaan: string;
  domisili: string;
  tempatKuliah: string;
  status: 'Diterima' | 'Tidak Diterima';
};

type RekapSekolahItem = {
  sekolah: string;
  lokasi: string;
  totalKuota: number;
  detailProdi: Array<{
    prodi: string;
    pendaftar: number;
    kuota: number;
  }>;
};

const tombolBiru =
  'inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2856D9]';

export default function DaftarPesertaAM() {
  const [peserta, setPeserta] = useState<Peserta[]>([]);
  const [pencarian, setPencarian] = useState('');
  const [terpilih, setTerpilih] = useState<number[]>([]);
  const [halaman, setHalaman] = useState(1);
  const [pesan, setPesan] = useState('');
  const [modalRekapOpen, setModalRekapOpen] = useState(false);
  const [modalPemetaanOpen, setModalPemetaanOpen] = useState(false);
  const [modalPublishOpen, setModalPublishOpen] = useState(false);
  const [selectedMahasiswaId, setSelectedMahasiswaId] = useState<string>('');
  const [cariSekolahPemetaan, setCariSekolahPemetaan] = useState('');

  useEffect(() => {
    void (async () => {
      try {
        const res = await pendaftaranService.list({
          jenis_program: 'asistensi_mengajar',
          limit: 100,
        });
        const details = await Promise.all(
          res.data.map((item) =>
            pendaftaranService.getById(item.id).catch(() => null),
          ),
        );
        setPeserta(
          res.data.map((item, idx) => {
            const d = details[idx];
            const tempat = d?.tempat_program as
              | { nama?: string; kota?: string; alamat?: string }
              | undefined;
            return {
              id: item.id,
              nim: d?.mahasiswa.nim || item.nim_mahasiswa,
              nama: d?.mahasiswa.nama || item.nama_mahasiswa,
              prodi: d?.mahasiswa.prodi || '-',
              sekolah: tempat?.nama || '-',
              pemetaan: tempat?.nama ? 'PUBLISH' : 'BELUM',
              domisili: tempat?.kota || tempat?.alamat || '-',
              tempatKuliah: 'Singaraja',
              status: item.status === 'ditolak' ? 'Tidak Diterima' : 'Diterima',
            };
          }),
        );
      } catch {
        setPeserta([]);
      }
    })();
  }, []);

  const dataPerHalaman = 10;

  const dataFilter = useMemo(() => {
    const keyword = pencarian.toLowerCase().trim();

    return peserta.filter((item) =>
      [item.nim, item.nama, item.prodi, item.sekolah, item.status].some(
        (value) => value.toLowerCase().includes(keyword),
      ),
    );
  }, [peserta, pencarian]);

  const rekapPendaftar = useMemo<RekapSekolahItem[]>(() => {
    const sekolahMap = new Map<
      string,
      {
        lokasi: string;
        prodiMap: Map<string, number>;
      }
    >();

    for (const item of peserta) {
      const namaSekolah =
        item.sekolah && item.sekolah !== '-' ? item.sekolah : 'Belum Dipetakan';
      const existing = sekolahMap.get(namaSekolah) ?? {
        lokasi: item.domisili && item.domisili !== '-' ? item.domisili : '-',
        prodiMap: new Map<string, number>(),
      };

      const prodiName = item.prodi || '-';
      existing.prodiMap.set(
        prodiName,
        (existing.prodiMap.get(prodiName) ?? 0) + 1,
      );
      sekolahMap.set(namaSekolah, existing);
    }

    return Array.from(sekolahMap.entries()).map(([sekolah, info]) => {
      const detailProdi = Array.from(info.prodiMap.entries()).map(
        ([prodi, count]) => ({
          prodi,
          pendaftar: count,
          kuota: count,
        }),
      );
      const totalKuota = detailProdi.reduce((sum, p) => sum + p.kuota, 0);

      return {
        sekolah,
        lokasi: info.lokasi,
        totalKuota,
        detailProdi,
      };
    });
  }, [peserta]);

  const daftarSekolahPemetaan = useMemo(() => {
    const keyword = cariSekolahPemetaan.trim().toLowerCase();
    return rekapPendaftar
      .filter((item) => item.sekolah !== 'Belum Dipetakan')
      .filter(
        (item) =>
          !keyword ||
          item.sekolah.toLowerCase().includes(keyword) ||
          item.lokasi.toLowerCase().includes(keyword),
      );
  }, [rekapPendaftar, cariSekolahPemetaan]);

  const handlePetakanMahasiswa = (namaSekolah: string, lokasi: string) => {
    if (!selectedMahasiswaId) {
      setPesan('Pilih mahasiswa terlebih dahulu sebelum memetakan ke sekolah.');
      return;
    }

    const mhsId = Number(selectedMahasiswaId);
    const mhs = peserta.find((p) => p.id === mhsId);

    setPeserta((current) =>
      current.map((item) =>
        item.id === mhsId
          ? {
              ...item,
              sekolah: namaSekolah,
              domisili: lokasi !== '-' ? lokasi : item.domisili,
              pemetaan: 'PUBLISH',
            }
          : item,
      ),
    );

    setPesan(
      `${mhs?.nama ?? 'Mahasiswa'} berhasil dipetakan ke ${namaSekolah}.`,
    );
    setModalPemetaanOpen(false);
    setSelectedMahasiswaId('');
    setCariSekolahPemetaan('');
  };

  const handleConfirmPublish = () => {
    if (terpilih.length === 0) return;

    const jumlah = terpilih.length;
    setPeserta((current) =>
      current.map((item) =>
        terpilih.includes(item.id) ? { ...item, pemetaan: 'PUBLISH' } : item,
      ),
    );
    setModalPublishOpen(false);
    setTerpilih([]);
    setPesan(
      `Pemetaan sekolah untuk ${jumlah} pendaftar terpilih berhasil dipublish.`,
    );
  };

  const totalHalaman = Math.max(
    1,
    Math.ceil(dataFilter.length / dataPerHalaman),
  );

  const dataTampil = dataFilter.slice(
    (halaman - 1) * dataPerHalaman,
    halaman * dataPerHalaman,
  );

  const semuaTerpilih =
    dataTampil.length > 0 &&
    dataTampil.every((item) => terpilih.includes(item.id));

  const toggleSemua = () => {
    if (semuaTerpilih) {
      setTerpilih((current) =>
        current.filter((id) => !dataTampil.some((item) => item.id === id)),
      );
    } else {
      setTerpilih((current) => [
        ...new Set([...current, ...dataTampil.map((item) => item.id)]),
      ]);
    }
  };

  const ubahStatus = (status: Peserta['status']) => {
    if (!terpilih.length) return;

    setPeserta((current) =>
      current.map((item) =>
        terpilih.includes(item.id) ? { ...item, status } : item,
      ),
    );

    setPesan(`${terpilih.length} peserta berhasil diperbarui.`);
    setTerpilih([]);
  };

  const hapusPeserta = () => {
    if (!terpilih.length) return;

    const jumlah = terpilih.length;

    setPeserta((current) =>
      current.filter((item) => !terpilih.includes(item.id)),
    );

    setTerpilih([]);
    setHalaman(1);
    setPesan(`${jumlah} peserta berhasil dihapus.`);
  };

  const exportLaporan = () => {
    const header = [
      'No',
      'NIM',
      'Nama',
      'Prodi',
      'Sekolah',
      'Pemetaan',
      'Domisili',
      'Tempat Kuliah',
      'Status',
    ];

    const rows = dataFilter.map((item, index) => [
      index + 1,
      item.nim,
      item.nama,
      item.prodi,
      item.sekolah,
      item.pemetaan,
      item.domisili,
      item.tempatKuliah,
      item.status,
    ]);

    const csv = [header, ...rows]
      .map((row) =>
        row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','),
      )
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'laporan-daftar-peserta.csv';
    link.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* JUDUL HALAMAN */}
      <div>
        <h2 className="text-[22px] font-bold text-[#263957]">Daftar Peserta</h2>
        <p className="mt-2 text-[13px] text-[#71819B]">
          Kelola data pendaftar Asistensi Mengajar.
        </p>
      </div>

      {/* CARD PENCARIAN */}
      <div className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h3 className="text-[14px] font-bold text-[#263957]">
            Data Daftar Peserta
          </h3>
          <p className="mt-1 text-[12px] text-[#71819B]">
            Cari dan kelola peserta yang mendaftar pada periode ini.
          </p>
        </div>

        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          {/* SEARCH */}
          <div className="relative w-full xl:max-w-[400px]">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8EA3C0]"
            />
            <input
              type="text"
              value={pencarian}
              onChange={(e) => {
                setPencarian(e.target.value);
                setHalaman(1);
              }}
              placeholder="Cari NIM, nama, prodi, atau sekolah..."
              className="h-10 w-full rounded-md border border-[#B8CCFF] bg-[#E7F0FC] pl-10 pr-3 text-[11px] text-[#34445E] outline-none transition placeholder:text-[#91A4BF] focus:border-[#3569F6] focus:bg-white"
            />
          </div>

          {/* TOMBOL AKSI */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedMahasiswaId('');
                setCariSekolahPemetaan('');
                setModalPemetaanOpen(true);
              }}
              className={tombolBiru}
            >
              <MapPin size={13} />
              Pemetaan Sekolah
            </button>

            <button
              type="button"
              onClick={() => setModalPublishOpen(true)}
              className={tombolBiru}
            >
              <Check size={13} />
              Publish Pemetaan Sekolah
            </button>

            <button
              type="button"
              onClick={exportLaporan}
              className={tombolBiru}
            >
              <Download size={13} />
              Export Laporan
            </button>

            <button
              type="button"
              onClick={() => setModalRekapOpen(true)}
              className={tombolBiru}
            >
              <ClipboardList size={13} />
              Rekap Pendaftar
            </button>
          </div>
        </div>
      </div>

      {/* CARD TABEL */}
      <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
        {/* TOOLBAR SELEKSI */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EEF7] px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={terpilih.length === 0}
              onClick={() => ubahStatus('Diterima')}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF] disabled:opacity-40"
            >
              <Check size={13} />
              Terima
            </button>

            <button
              type="button"
              disabled={terpilih.length === 0}
              onClick={() => ubahStatus('Tidak Diterima')}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#F2D8B5] bg-white px-3 text-[10px] font-semibold text-[#B7791F] transition hover:bg-[#FFF8ED] disabled:opacity-40"
            >
              <X size={13} />
              Tolak
            </button>

            <button
              type="button"
              disabled={terpilih.length === 0}
              onClick={hapusPeserta}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 text-[10px] font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-40"
            >
              <Trash2 size={12} />
              Hapus
            </button>
          </div>

          <span className="text-[11px] text-[#8291A8]">
            {terpilih.length} peserta dipilih
          </span>
        </div>

        {/* NOTIFIKASI */}
        {pesan && (
          <div className="flex items-center gap-2 border-b border-[#E8EEF7] bg-[#F0FBF4] px-5 py-3 text-[11px] text-[#23834B]">
            <CheckCircle2 size={14} />
            {pesan}
            <button
              type="button"
              onClick={() => setPesan('')}
              className="ml-auto"
            >
              Tutup
            </button>
          </div>
        )}

        {/* ISI TABEL */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1200px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#DCE5F1] bg-[#F4F7FC]">
                <th className="w-12 px-4 py-3 text-center text-[11px] font-semibold text-[#536782]">
                  No
                </th>

                <th className="w-10 px-2 py-3 text-center">
                  <input
                    type="checkbox"
                    checked={semuaTerpilih}
                    onChange={toggleSemua}
                    className="h-3.5 w-3.5 accent-[#3569F6]"
                    aria-label="Pilih semua peserta"
                  />
                </th>

                {[
                  'NIM',
                  'Nama',
                  'Prodi',
                  'Sekolah',
                  'Pemetaan',
                  'Domisili',
                  'Tempat Kuliah',
                  'Status',
                ].map((judul) => (
                  <th
                    key={judul}
                    className="whitespace-nowrap px-4 py-3 text-[11px] font-semibold text-[#536782]"
                  >
                    {judul}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {dataTampil.length > 0 ? (
                dataTampil.map((item, index) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#EDF1F7] transition hover:bg-[#F8FAFF]"
                  >
                    <td className="px-4 py-5 text-center text-[11px] text-[#8291A8]">
                      {(halaman - 1) * dataPerHalaman + index + 1}
                    </td>

                    <td className="px-2 py-5 text-center">
                      <input
                        type="checkbox"
                        checked={terpilih.includes(item.id)}
                        onChange={() =>
                          setTerpilih((current) =>
                            current.includes(item.id)
                              ? current.filter((id) => id !== item.id)
                              : [...current, item.id],
                          )
                        }
                        className="h-3.5 w-3.5 accent-[#3569F6]"
                        aria-label={`Pilih ${item.nama}`}
                      />
                    </td>

                    <td className="px-4 py-5 text-[11px] text-[#354760]">
                      {item.nim}
                    </td>

                    <td className="px-4 py-5 text-[11px] font-semibold text-[#263957]">
                      {item.nama}
                    </td>

                    <td className="max-w-[190px] px-4 py-5 text-[11px] leading-relaxed text-[#536782]">
                      {item.prodi}
                    </td>

                    <td className="max-w-[180px] px-4 py-5 text-[11px] leading-relaxed text-[#536782]">
                      {item.sekolah}
                    </td>

                    <td className="px-4 py-5">
                      <span className="rounded bg-[#EAF8EF] px-2 py-1 text-[10px] font-semibold text-[#23834B]">
                        {item.pemetaan}
                      </span>
                    </td>

                    <td className="px-4 py-5 text-[11px] leading-relaxed text-[#536782]">
                      {item.domisili.split(', ').map((bagian, i) => (
                        <div key={`${item.id}-${i}`}>• {bagian}</div>
                      ))}
                    </td>

                    <td className="px-4 py-5 text-[11px] text-[#536782]">
                      {item.tempatKuliah}
                    </td>

                    <td className="px-4 py-5">
                      <span
                        className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          item.status === 'Diterima'
                            ? 'bg-[#EAF8EF] text-[#23834B]'
                            : 'bg-[#FFF0F0] text-[#D14343]'
                        }`}
                      >
                        {item.status === 'Diterima' ? (
                          <CheckCircle2 size={11} />
                        ) : (
                          <XCircle size={11} />
                        )}
                        {item.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={11}
                    className="px-4 py-12 text-center text-[12px] text-[#8291A8]"
                  >
                    Tidak ada peserta yang ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-[#8291A8]">
            Menampilkan{' '}
            <span className="font-semibold text-[#354760]">
              {dataTampil.length > 0 ? (halaman - 1) * dataPerHalaman + 1 : 0}
              {' - '}
              {(halaman - 1) * dataPerHalaman + dataTampil.length}
            </span>{' '}
            dari{' '}
            <span className="font-semibold text-[#354760]">
              {dataFilter.length}
            </span>{' '}
            data
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={halaman === 1}
              onClick={() => setHalaman((current) => current - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE5F1] text-[#536782] hover:bg-[#F4F7FC] disabled:opacity-40"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft size={14} />
            </button>

            <span className="text-[11px] text-[#536782]">
              Halaman {halaman} dari {totalHalaman}
            </span>

            <button
              type="button"
              disabled={halaman >= totalHalaman}
              onClick={() => setHalaman((current) => current + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE5F1] text-[#536782] hover:bg-[#F4F7FC] disabled:opacity-40"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* MODAL REKAP PENDAFTAR */}
      {modalRekapOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModalRekapOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rekap-pendaftar-title"
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <ClipboardList size={17} />
                </div>
                <div>
                  <h2
                    id="rekap-pendaftar-title"
                    className="text-[15px] font-bold text-[#172943]"
                  >
                    Rekap Pendaftar Per Sekolah
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#71819B]">
                    Ringkasan kuota dan jumlah pendaftar berdasarkan sekolah dan
                    program studi.
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setModalRekapOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded text-[#7B8AA1] hover:bg-[#F3F6FA]"
              >
                <X size={16} />
              </button>
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto p-5">
              <div className="overflow-x-auto rounded-lg border border-[#DCE5F1]">
                <table className="w-full min-w-[680px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#DCE5F1] bg-[#EEF4FF]">
                      <th className="w-12 px-4 py-3 text-center text-[11px] font-bold text-[#52627A]">
                        No
                      </th>
                      <th className="px-4 py-3 text-[11px] font-bold text-[#52627A]">
                        Sekolah
                      </th>
                      <th className="w-28 px-4 py-3 text-center text-[11px] font-bold text-[#52627A]">
                        Total Kuota
                      </th>
                      <th className="px-4 py-3 text-[11px] font-bold text-[#52627A]">
                        Detail Kuota (Pendaftar/Kuota)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {rekapPendaftar.length > 0 ? (
                      rekapPendaftar.map((item, idx) => (
                        <tr
                          key={item.sekolah}
                          className="border-b border-[#EDF1F7] align-top last:border-b-0 hover:bg-[#F8FAFF]"
                        >
                          <td className="px-4 py-3.5 text-center text-[11px] font-semibold text-[#52627A]">
                            {idx + 1}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="text-[11px] font-bold text-[#172943]">
                              {item.sekolah}
                            </p>
                            <p className="mt-0.5 text-[10px] text-[#71819B]">
                              ({item.lokasi})
                            </p>
                          </td>
                          <td className="px-4 py-3.5 text-center text-[12px] font-bold text-[#245BD6]">
                            {item.totalKuota}
                          </td>
                          <td className="px-4 py-3.5">
                            <ol className="space-y-1 text-[11px] text-[#354760]">
                              {item.detailProdi.map((p, pIdx) => (
                                <li key={`${item.sekolah}-${p.prodi}`}>
                                  {pIdx + 1}.{' '}
                                  <span className="font-semibold text-[#245BD6]">
                                    ({p.pendaftar}/{p.kuota})
                                  </span>{' '}
                                  {p.prodi}
                                </li>
                              ))}
                            </ol>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-10 text-center text-[11px] text-[#71819B]"
                        >
                          Belum ada data rekap pendaftar.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <footer className="flex justify-end border-t border-[#E8EEF7] bg-[#F8FAFD] px-5 py-3">
              <button
                type="button"
                onClick={() => setModalRekapOpen(false)}
                className="h-8 rounded-md border border-[#DCE5F1] bg-white px-4 text-[11px] font-semibold text-[#52627A] hover:bg-slate-50"
              >
                Tutup
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* MODAL PEMETAAN SEKOLAH */}
      {modalPemetaanOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModalPemetaanOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pemetaan-sekolah-title"
            className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <MapPin size={17} />
                </div>
                <div>
                  <h2
                    id="pemetaan-sekolah-title"
                    className="text-[15px] font-bold text-[#172943]"
                  >
                    Pemetaan Sekolah
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#71819B]">
                    Pilih mahasiswa dan tentukan sekolah penempatan Asistensi
                    Mengajar.
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setModalPemetaanOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded text-[#7B8AA1] hover:bg-[#F3F6FA]"
              >
                <X size={16} />
              </button>
            </header>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-[#40516A]">
                    Pilih Mahasiswa
                  </label>
                  <select
                    value={selectedMahasiswaId}
                    onChange={(e) => setSelectedMahasiswaId(e.target.value)}
                    className="h-9 w-full rounded-md border border-[#DCE5F1] bg-white px-3 text-[11px] text-[#354760] outline-none focus:border-[#3569F6]"
                  >
                    <option value="">-- pilih mahasiswa --</option>
                    {peserta.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nim} - {m.nama} ({m.prodi})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold text-[#40516A]">
                    Pencarian :
                  </label>
                  <div className="relative">
                    <Search
                      size={15}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8EA3C0]"
                    />
                    <input
                      type="text"
                      value={cariSekolahPemetaan}
                      onChange={(e) => setCariSekolahPemetaan(e.target.value)}
                      placeholder="Cari nama sekolah atau lokasi..."
                      className="h-9 w-full rounded-md border border-[#DCE5F1] bg-white pl-9 pr-3 text-[11px] text-[#354760] outline-none focus:border-[#3569F6]"
                    />
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-[#DCE5F1]">
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#DCE5F1] bg-[#EEF4FF]">
                      <th className="w-12 px-4 py-3 text-center text-[11px] font-bold text-[#52627A]">
                        No
                      </th>
                      <th className="px-4 py-3 text-[11px] font-bold text-[#52627A]">
                        Sekolah
                      </th>
                      <th className="w-24 px-4 py-3 text-center text-[11px] font-bold text-[#52627A]">
                        Kuota
                      </th>
                      <th className="w-28 px-4 py-3 text-center text-[11px] font-bold text-[#52627A]">
                        Mendaftar
                      </th>
                      <th className="w-32 px-4 py-3 text-center text-[11px] font-bold text-[#52627A]">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {daftarSekolahPemetaan.length > 0 ? (
                      daftarSekolahPemetaan.map((item, idx) => {
                        const totalMendaftar = item.detailProdi.reduce(
                          (sum, p) => sum + p.pendaftar,
                          0,
                        );
                        return (
                          <tr
                            key={item.sekolah}
                            className="border-b border-[#EDF1F7] last:border-b-0 hover:bg-[#F8FAFF]"
                          >
                            <td className="px-4 py-3 text-center text-[11px] font-semibold text-[#52627A]">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3">
                              <p className="text-[11px] font-bold text-[#172943]">
                                {item.sekolah}
                              </p>
                              <p className="mt-0.5 text-[10px] text-[#71819B]">
                                ({item.lokasi})
                              </p>
                            </td>
                            <td className="px-4 py-3 text-center text-[11px] font-semibold text-[#354760]">
                              {item.totalKuota}
                            </td>
                            <td className="px-4 py-3 text-center text-[11px] font-semibold text-[#245BD6]">
                              {totalMendaftar}
                            </td>
                            <td className="px-4 py-3 text-center">
                              <button
                                type="button"
                                disabled={!selectedMahasiswaId}
                                onClick={() =>
                                  handlePetakanMahasiswa(
                                    item.sekolah,
                                    item.lokasi,
                                  )
                                }
                                className="inline-flex h-8 items-center justify-center gap-1 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2856D9] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Check size={12} />
                                Petakan
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-10 text-center text-[11px] text-[#71819B]"
                        >
                          Tidak ada data sekolah yang ditemukan.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <footer className="flex justify-end border-t border-[#E8EEF7] bg-[#F8FAFD] px-5 py-3">
              <button
                type="button"
                onClick={() => setModalPemetaanOpen(false)}
                className="h-8 rounded-md border border-[#DCE5F1] bg-white px-4 text-[11px] font-semibold text-[#52627A] hover:bg-slate-50"
              >
                Tutup
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI PUBLISH PEMETAAN SEKOLAH */}
      {modalPublishOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setModalPublishOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="publish-pemetaan-title"
            className="w-full max-w-md overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <Check size={17} />
                </div>
                <h2
                  id="publish-pemetaan-title"
                  className="text-[14px] font-bold text-[#172943]"
                >
                  Konfirmasi Publish Pemetaan
                </h2>
              </div>

              <button
                type="button"
                aria-label="Tutup modal"
                onClick={() => setModalPublishOpen(false)}
                className="flex h-7 w-7 items-center justify-center rounded text-[#7B8AA1] hover:bg-[#F3F6FA]"
              >
                <X size={16} />
              </button>
            </header>

            <div className="p-5">
              <p className="text-[12px] leading-relaxed text-[#354760]">
                Publish pemetaan sekolah bagi pendaftar yang dicentang?
              </p>
              <p className="mt-2 text-[11px] text-[#71819B]">
                {terpilih.length > 0
                  ? `${terpilih.length} pendaftar terpilih akan dipublish pemetaan sekolahnya.`
                  : 'Belum ada pendaftar yang dicentang. Silakan centang pendaftar terlebih dahulu pada tabel.'}
              </p>
            </div>

            <footer className="flex justify-end gap-2 border-t border-[#E8EEF7] bg-[#F8FAFD] px-5 py-3">
              <button
                type="button"
                onClick={() => setModalPublishOpen(false)}
                className="h-8 rounded-md border border-[#DCE5F1] bg-white px-4 text-[11px] font-semibold text-[#52627A] hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={terpilih.length === 0}
                onClick={handleConfirmPublish}
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2856D9] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Check size={13} />
                Publish
              </button>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
