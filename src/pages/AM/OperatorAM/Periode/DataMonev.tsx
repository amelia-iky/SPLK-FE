import {
  BookOpen,
  ClipboardList,
  Download,
  FileText,
  FolderOpen,
  Info,
  MessageCircle,
  Search,
  Send,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { pendaftaranService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

type Peserta = {
  id: number;
  nim: string;
  nama: string;
  prodi: string;
  sekolah: string;
  kelompok: string;
  kontak: string;
};

type Jurnal = {
  id: number;
  program: string;
  tanggal: string;
  jam: string;
  kegiatan: string;
};

type Proker = {
  id: number;
  program: string;
  tanggal: string;
  keterangan: string;
};

type Berkas = {
  id: number;
  nama: string;
  keterangan: string;
  lampiran: string;
  status: string;
};

type ModalType = 'jurnal' | 'proker' | 'berkas' | 'diskusi' | null;

const dataPeserta: Peserta[] = [
  {
    id: 1,
    nim: '8100042989',
    nama: 'dummy42989',
    prodi: 'Pendidikan Guru Sekolah Dasar (PGSD) (S1)',
    sekolah: 'SD NEGERI 2 KALIBUKBUK',
    kelompok: '1',
    kontak: '081234567890',
  },
  {
    id: 2,
    nim: '8100016440',
    nama: 'dummy16440',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK NEGERI 1 SINGARAJA',
    kelompok: '2',
    kontak: '081234567891',
  },
  {
    id: 3,
    nim: '8100017965',
    nama: 'dummy17965',
    prodi: 'Pendidikan Bahasa Inggris (S1)',
    sekolah: 'SMK NEGERI 1 SINGARAJA',
    kelompok: '3',
    kontak: '081234567892',
  },
];

const dataJurnal: Jurnal[] = [
  {
    id: 1,
    program: 'Observasi lingkungan sekolah',
    tanggal: '10 Oktober 2026',
    jam: '08.00 - 10.00',
    kegiatan: 'Melakukan observasi lingkungan dan fasilitas sekolah.',
  },
  {
    id: 2,
    program: 'Pendampingan pembelajaran',
    tanggal: '12 Oktober 2026',
    jam: '09.00 - 11.00',
    kegiatan: 'Mendampingi kegiatan pembelajaran di kelas.',
  },
];

const dataProker: Proker[] = [
  {
    id: 1,
    program: 'Literasi Sekolah',
    tanggal: '15 Oktober 2026',
    keterangan: 'Pelaksanaan kegiatan literasi bersama siswa.',
  },
  {
    id: 2,
    program: 'Kebersihan Lingkungan',
    tanggal: '18 Oktober 2026',
    keterangan: 'Program kerja kebersihan lingkungan sekolah.',
  },
];

const dataBerkas: Berkas[] = [
  {
    id: 1,
    nama: 'Laporan Kegiatan',
    keterangan: 'Laporan pelaksanaan kegiatan mahasiswa.',
    lampiran: 'laporan-kegiatan.pdf',
    status: 'Diterima',
  },
  {
    id: 2,
    nama: 'Dokumentasi Kegiatan',
    keterangan: 'Dokumentasi kegiatan di sekolah.',
    lampiran: 'dokumentasi.pdf',
    status: 'Menunggu',
  },
];

export default function DataMonev() {
  const [pesertaList, setPesertaList] = useState<Peserta[]>(dataPeserta);
  const [search, setSearch] = useState('');
  const [pesertaAktif, setPesertaAktif] = useState<Peserta | null>(null);
  const [modalAktif, setModalAktif] = useState<ModalType>(null);
  const [pesanDiskusi, setPesanDiskusi] = useState('');
  const [riwayatDiskusi, setRiwayatDiskusi] = useState([
    {
      pengirim: 'Mahasiswa',
      pesan: 'Selamat pagi, izin menyampaikan perkembangan kegiatan.',
      waktu: '09.00',
    },
    {
      pengirim: 'Dosen Monev',
      pesan: 'Baik, silakan lanjutkan dan lengkapi laporan kegiatan.',
      waktu: '09.15',
    },
  ]);

  const loadPeserta = useCallback(async (isActive: () => boolean) => {
    try {
      const res = await pendaftaranService.list({
        jenis_program: 'asistensi_mengajar',
        limit: 100,
      });

      if (!isActive()) return;

      if (!res.data || res.data.length === 0) {
        setPesertaList(dataPeserta);
        setDummyFallbackStatus(
          true,
          'Menampilkan data dummy dari FE karena data pendaftaran kosong dan fitur Jurnal, Proker, Berkas, serta Diskusi Daring Monev belum terhubung ke BE.',
        );
        return;
      }

      const mapped = await Promise.all(
        res.data.map(async (item, index) => {
          const detail = await pendaftaranService
            .getById(item.id)
            .catch(() => null);
          const rawItem = item as unknown as Record<string, unknown>;
          const rawDetail = (detail ?? {}) as unknown as Record<
            string,
            unknown
          >;
          const kelompokObj = (rawDetail.kelompok_am ??
            rawDetail.kelompok ??
            rawDetail.kelompok_kkn ??
            null) as Record<string, unknown> | null;

          const kelompokValue =
            kelompokObj &&
            (typeof kelompokObj.nama_kelompok === 'string' ||
              typeof kelompokObj.nama === 'string' ||
              typeof kelompokObj.nomor === 'number' ||
              typeof kelompokObj.nomor === 'string')
              ? String(
                  kelompokObj.nama_kelompok ??
                    kelompokObj.nama ??
                    kelompokObj.nomor,
                )
              : typeof rawItem.kelompok === 'string' ||
                  typeof rawItem.kelompok === 'number'
                ? String(rawItem.kelompok)
                : String(index + 1);

          const kontakValue =
            (typeof detail?.mahasiswa === 'object' &&
              detail?.mahasiswa &&
              'no_hp' in detail.mahasiswa &&
              typeof detail.mahasiswa.no_hp === 'string' &&
              detail.mahasiswa.no_hp) ||
            (typeof rawItem.no_hp === 'string' && rawItem.no_hp) ||
            '-';

          return {
            id: item.id,
            nim: detail?.mahasiswa.nim || item.nim_mahasiswa || '-',
            nama: detail?.mahasiswa.nama || item.nama_mahasiswa || '-',
            prodi: detail?.mahasiswa.prodi || '-',
            sekolah: detail?.tempat_program?.nama || '-',
            kelompok: kelompokValue,
            kontak: kontakValue,
          } satisfies Peserta;
        }),
      );

      if (!isActive()) return;

      if (mapped.length > 0) {
        setPesertaList(mapped);
        setDummyFallbackStatus(
          true,
          'Data peserta dimuat dari BE; data/fitur Jurnal, Proker, Berkas, dan Diskusi Daring Monev masih menggunakan data dummy di FE.',
        );
      } else {
        setPesertaList(dataPeserta);
        setDummyFallbackStatus(
          true,
          'Menampilkan data dummy dari FE karena data pendaftaran kosong dan fitur Jurnal, Proker, Berkas, serta Diskusi Daring Monev belum terhubung ke BE.',
        );
      }
    } catch {
      if (!isActive()) return;
      setPesertaList(dataPeserta);
      setDummyFallbackStatus(
        true,
        'Menampilkan data dummy dari FE karena gagal memuat dari BE dan fitur Jurnal, Proker, Berkas, serta Diskusi Daring Monev belum terhubung.',
      );
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadPeserta(() => active);
    });
    return () => {
      active = false;
      setDummyFallbackStatus(false);
    };
  }, [loadPeserta]);

  const dataFilter = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    if (!keyword) return pesertaList;

    return pesertaList.filter((item) =>
      [
        item.nim,
        item.nama,
        item.prodi,
        item.sekolah,
        item.kelompok,
        item.kontak,
      ]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [pesertaList, search]);

  const bukaModal = (peserta: Peserta, jenis: ModalType) => {
    setPesertaAktif(peserta);
    setModalAktif(jenis);
    setPesanDiskusi('');
  };

  const tutupModal = () => {
    setModalAktif(null);
    setPesertaAktif(null);
  };

  const kirimDiskusi = () => {
    if (!pesanDiskusi.trim()) return;

    setRiwayatDiskusi((current) => [
      ...current,
      {
        pengirim: 'Admin Monev',
        pesan: pesanDiskusi.trim(),
        waktu: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      },
    ]);

    setPesanDiskusi('');
  };

  const unduhLampiran = (namaFile: string) => {
    alert(`File ${namaFile} belum tersedia untuk diunduh.`);
  };

  const tombolAksi = (
    peserta: Peserta,
    jenis: Exclude<ModalType, null>,
    label: string,
    Icon: typeof BookOpen,
  ) => (
    <button
      type="button"
      onClick={() => bukaModal(peserta, jenis)}
      title={label}
      className="inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-2.5 text-[9px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
    >
      <Icon size={13} />
      {label}
    </button>
  );

  return (
    <div className="space-y-5">
      {/* JUDUL HALAMAN */}
      <div>
        <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
          Data Monev
        </h1>
        <p className="mt-1 text-[11px] text-[#8291A8]">
          Kelola dan pantau aktivitas mahasiswa Asistensi Mengajar.
        </p>
      </div>

      {/* CARD SEARCH */}
      <div className="rounded-xl border border-[#B8CCFF] bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="text-[13px] font-bold text-[#263957]">
            Data Monitoring dan Evaluasi
          </h2>
          <p className="mt-1 text-[10px] text-[#8291A8]">
            Cari peserta berdasarkan NIM, nama, prodi, atau sekolah.
          </p>
        </div>

        <div className="relative w-full max-w-105">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8EA3C0]"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari NIM, nama, prodi, atau sekolah..."
            className="h-10 w-full rounded-md border border-[#B8CCFF] bg-[#E7F0FC] pl-10 pr-3 text-[11px] text-[#34445E] outline-none transition placeholder:text-[#91A4BF] focus:border-[#3569F6] focus:bg-white"
          />
        </div>
      </div>

      {/* CARD TABEL */}
      <div className="overflow-hidden rounded-xl border border-[#B8CCFF] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-275 border-collapse text-left">
            <thead>
              <tr className="bg-[#F4F7FC]">
                {[
                  'No',
                  'NIM',
                  'Nama',
                  'Prodi',
                  'Sekolah',
                  'Kelompok',
                  'Kontak',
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
                dataFilter.map((peserta, index) => (
                  <tr
                    key={peserta.id}
                    className="border-b border-[#EDF1F7] transition hover:bg-[#F9FBFF]"
                  >
                    <td className="px-4 py-4 text-[10px] text-[#8291A8]">
                      {index + 1}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#52627A]">
                      {peserta.nim}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[10px] font-semibold text-[#263957]">
                      {peserta.nama}
                    </td>

                    <td className="min-w-47.5 px-4 py-4 text-[10px] text-[#52627A]">
                      {peserta.prodi}
                    </td>

                    <td className="min-w-47.5 px-4 py-4 text-[10px] text-[#52627A]">
                      {peserta.sekolah}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-center text-[10px] text-[#52627A]">
                      {peserta.kelompok.trim()}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-[10px] text-[#52627A]">
                      {peserta.kontak}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex min-w-85 flex-wrap gap-1.5">
                        {tombolAksi(peserta, 'jurnal', 'Jurnal', BookOpen)}
                        {tombolAksi(peserta, 'proker', 'Proker', ClipboardList)}
                        {tombolAksi(peserta, 'berkas', 'Berkas', FolderOpen)}
                        {tombolAksi(
                          peserta,
                          'diskusi',
                          'Diskusi Daring',
                          MessageCircle,
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-[11px] text-[#8291A8]"
                  >
                    Data peserta tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL */}
      {modalAktif && pesertaAktif && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#17243B]/45 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) tutupModal();
          }}
        >
          <div className="flex max-h-[90vh] w-full max-w-212.5 flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            {/* HEADER MODAL */}
            <div className="flex items-start justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <Info size={17} />
                </div>
                <div>
                  <h2 className="text-[14px] font-bold text-[#263957]">
                    {modalAktif === 'jurnal' && 'Jurnal Mahasiswa'}
                    {modalAktif === 'proker' && 'Program Kerja Mahasiswa'}
                    {modalAktif === 'berkas' && 'Berkas Mahasiswa'}
                    {modalAktif === 'diskusi' && 'Diskusi Daring'}
                  </h2>
                  <p className="mt-1 text-[10px] text-[#8291A8]">
                    {pesertaAktif.nama} · {pesertaAktif.nim}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={tutupModal}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8291A8] transition hover:bg-[#F1F4F9] hover:text-[#263957]"
              >
                <X size={17} />
              </button>
            </div>

            {/* ISI MODAL */}
            <div className="overflow-y-auto p-5">
              {modalAktif === 'jurnal' && (
                <div>
                  <div className="mb-4">
                    <h3 className="text-[12px] font-bold text-[#263957]">
                      Daftar Jurnal Mahasiswa
                    </h3>
                    <p className="mt-1 text-[10px] text-[#8291A8]">
                      Riwayat kegiatan yang dilaporkan oleh mahasiswa.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-150 text-left">
                      <thead>
                        <tr className="bg-[#F4F7FC]">
                          {[
                            'No',
                            'Program',
                            'Tanggal Kegiatan',
                            'Jam',
                            'Kegiatan',
                          ].map((heading) => (
                            <th
                              key={heading}
                              className="border-b border-[#E3EAF5] px-3 py-3 text-[9px] font-bold uppercase text-[#71819B]"
                            >
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {dataJurnal.map((item) => (
                          <tr
                            key={item.id}
                            className="border-b border-[#EDF1F7]"
                          >
                            <td className="px-3 py-3 text-[10px] text-[#8291A8]">
                              {item.id}
                            </td>
                            <td className="px-3 py-3 text-[10px] text-[#52627A]">
                              {item.program}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#52627A]">
                              {item.tanggal}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#52627A]">
                              {item.jam}
                            </td>
                            <td className="min-w-45 px-3 py-3 text-[10px] text-[#52627A]">
                              {item.kegiatan}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {modalAktif === 'proker' && (
                <div>
                  <div className="mb-4">
                    <h3 className="text-[12px] font-bold text-[#263957]">
                      Daftar Program Kerja
                    </h3>
                    <p className="mt-1 text-[10px] text-[#8291A8]">
                      Program kerja yang direncanakan dan dilaksanakan
                      mahasiswa.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-150 text-left">
                      <thead>
                        <tr className="bg-[#F4F7FC]">
                          {['No', 'Program', 'Tanggal', 'Keterangan'].map(
                            (heading) => (
                              <th
                                key={heading}
                                className="border-b border-[#E3EAF5] px-3 py-3 text-[9px] font-bold uppercase text-[#71819B]"
                              >
                                {heading}
                              </th>
                            ),
                          )}
                        </tr>
                      </thead>
                      <tbody>
                        {dataProker.map((item) => (
                          <tr
                            key={item.id}
                            className="border-b border-[#EDF1F7]"
                          >
                            <td className="px-3 py-3 text-[10px] text-[#8291A8]">
                              {item.id}
                            </td>
                            <td className="px-3 py-3 text-[10px] text-[#52627A]">
                              {item.program}
                            </td>
                            <td className="whitespace-nowrap px-3 py-3 text-[10px] text-[#52627A]">
                              {item.tanggal}
                            </td>
                            <td className="min-w-50 px-3 py-3 text-[10px] text-[#52627A]">
                              {item.keterangan}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {modalAktif === 'berkas' && (
                <div>
                  <div className="mb-4">
                    <h3 className="text-[12px] font-bold text-[#263957]">
                      Daftar Berkas Mahasiswa
                    </h3>
                    <p className="mt-1 text-[10px] text-[#8291A8]">
                      Daftar jenis berkas dan status pengumpulan.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-162.5 text-left">
                      <thead>
                        <tr className="bg-[#F4F7FC]">
                          {[
                            'No',
                            'Nama Jenis Berkas',
                            'Keterangan',
                            'Lampiran',
                            'Status',
                          ].map((heading) => (
                            <th
                              key={heading}
                              className="border-b border-[#E3EAF5] px-3 py-3 text-[9px] font-bold uppercase text-[#71819B]"
                            >
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {dataBerkas.map((item) => (
                          <tr
                            key={item.id}
                            className="border-b border-[#EDF1F7]"
                          >
                            <td className="px-3 py-3 text-[10px] text-[#8291A8]">
                              {item.id}
                            </td>
                            <td className="px-3 py-3 text-[10px] font-medium text-[#263957]">
                              {item.nama}
                            </td>
                            <td className="min-w-45 px-3 py-3 text-[10px] text-[#52627A]">
                              {item.keterangan}
                            </td>
                            <td className="px-3 py-3">
                              <button
                                type="button"
                                onClick={() => unduhLampiran(item.lampiran)}
                                className="inline-flex items-center gap-1.5 text-[10px] font-medium text-[#3569F6] hover:underline"
                              >
                                <FileText size={13} />
                                {item.lampiran}
                                <Download size={12} />
                              </button>
                            </td>
                            <td className="px-3 py-3">
                              <span
                                className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                                  item.status === 'Diterima'
                                    ? 'bg-[#E5F7EC] text-[#269653]'
                                    : 'bg-[#FFF5E8] text-[#C1842D]'
                                }`}
                              >
                                {item.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {modalAktif === 'diskusi' && (
                <div className="flex min-h-100 flex-col">
                  <div className="mb-4">
                    <h3 className="text-[12px] font-bold text-[#263957]">
                      Sesi Diskusi Daring
                    </h3>
                    <p className="mt-1 text-[10px] text-[#8291A8]">
                      Ruang komunikasi monitoring mahasiswa.
                    </p>
                  </div>

                  <div className="flex-1 space-y-3 rounded-lg border border-[#E3EAF5] bg-[#F8FAFE] p-4">
                    {riwayatDiskusi.map((item, index) => (
                      <div
                        key={index}
                        className={`flex ${
                          item.pengirim === 'Admin Monev'
                            ? 'justify-end'
                            : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-xl px-4 py-3 ${
                            item.pengirim === 'Admin Monev'
                              ? 'bg-[#3569F6] text-white'
                              : 'border border-[#E3EAF5] bg-white text-[#263957]'
                          }`}
                        >
                          <p className="text-[9px] font-semibold">
                            {item.pengirim}
                          </p>
                          <p className="mt-1 text-[10px] leading-5">
                            {item.pesan}
                          </p>
                          <p
                            className={`mt-1 text-right text-[8px] ${
                              item.pengirim === 'Admin Monev'
                                ? 'text-blue-100'
                                : 'text-[#91A0B5]'
                            }`}
                          >
                            {item.waktu}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex gap-2">
                    <input
                      type="text"
                      value={pesanDiskusi}
                      onChange={(event) => setPesanDiskusi(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') kirimDiskusi();
                      }}
                      placeholder="Tulis pesan diskusi..."
                      className="h-10 min-w-0 flex-1 rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#263957] outline-none focus:border-[#3569F6]"
                    />
                    <button
                      type="button"
                      onClick={kirimDiskusi}
                      disabled={!pesanDiskusi.trim()}
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2856D9] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Send size={14} />
                      Kirim
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* FOOTER MODAL */}
            <div className="flex justify-end border-t border-[#E8EEF7] px-5 py-3">
              <button
                type="button"
                onClick={tutupModal}
                className="h-9 rounded-md border border-[#DCE5F1] bg-white px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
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
