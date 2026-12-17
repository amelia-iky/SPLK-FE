import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  LocateFixed,
  MapPin,
  Maximize,
  Minus,
  Navigation,
  Phone,
  Plus,
  UserRound,
  Users,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { kknService, pendaftaranService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

export default function PenempatanKKN() {
  const [data, setData] = useState({
    namaDesa: 'Belum Ditentukan',
    kecamatan: '-',
    kabupaten: '-',
    kelompokNama: '-',
    jumlahMahasiswa: 0,
    periode: '-',
    namaKepalaDesa: '-',
    telpKepalaDesa: '-',
    namaKoordinator: '-',
    nimKoordinator: '-',
    telpKoordinator: '-',
    alamatKantorDesa: '-',
  });

  useEffect(() => {
    setDummyFallbackStatus(false);
    void (async () => {
      try {
        const daftarRes = await pendaftaranService.list({
          jenis_program: 'kkn',
          limit: 50,
        });
        const first = daftarRes.data[0];
        if (!first) return;
        const detail = await pendaftaranService.getById(first.id);
        let kelompokDetail = null;
        if (detail.kelompok_kkn?.id) {
          kelompokDetail = await kknService
            .getKelompok(detail.kelompok_kkn.id)
            .catch(() => null);
        }
        const firstAnggota = kelompokDetail?.anggota[0];
        const namaTempat =
          kelompokDetail &&
          'nama_tempat' in kelompokDetail &&
          typeof kelompokDetail.nama_tempat === 'string'
            ? kelompokDetail.nama_tempat
            : undefined;
        const namaPembimbing =
          kelompokDetail &&
          'nama_pembimbing_lapangan' in kelompokDetail &&
          typeof kelompokDetail.nama_pembimbing_lapangan === 'string'
            ? kelompokDetail.nama_pembimbing_lapangan
            : undefined;

        setData({
          namaDesa:
            namaTempat || detail.tempat_program?.nama || 'Belum Ditentukan',
          kecamatan: '-',
          kabupaten: detail.tempat_program?.kota || '-',
          kelompokNama:
            kelompokDetail?.nama_kelompok ||
            detail.kelompok_kkn?.nama_kelompok ||
            '-',
          jumlahMahasiswa:
            kelompokDetail?.anggota.length || daftarRes.data.length,
          periode: detail.periode.nama || first.nama_periode || '-',
          namaKepalaDesa:
            namaPembimbing || detail.pembimbing_lapangan?.nama || '-',
          telpKepalaDesa: detail.pembimbing_lapangan?.kontak || '-',
          namaKoordinator: firstAnggota?.nama || detail.mahasiswa.nama || '-',
          nimKoordinator: firstAnggota?.nim || detail.mahasiswa.nim || '-',
          telpKoordinator: '-',
          alamatKantorDesa: detail.tempat_program?.alamat || '-',
        });
      } catch {
        // tetap tampilkan default kosong
      } finally {
        setDummyFallbackStatus(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* 1. JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Informasi Penempatan KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Informasi desa binaan tempat pelaksanaan dan bimbingan program KKN
            mahasiswa.
          </p>
        </div>

        {/* 2. CARD PENEMPATAN SESUAI PENGUMUMAN */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-3 px-4 pb-3 pt-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                <MapPin size={18} />
              </div>

              <div>
                <h2 className="text-[13px] font-bold text-[#172943]">
                  {data.namaDesa.toUpperCase()}
                </h2>
                <p className="mt-0.5 text-[11px] text-[#71819B]">
                  Kecamatan {data.kecamatan}, Kabupaten {data.kabupaten},
                  Provinsi Bali
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[9px] font-semibold text-emerald-700">
              <CheckCircle2 size={12} />
              Penempatan Terkonfirmasi
            </span>
          </div>

          <div className="border-t border-[#E8EEF7] p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_1fr]">
              {/* Kolom Kiri: Rincian Administrasi Desa & Wilayah */}
              <div className="min-w-0">
                <div className="mb-3">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#52627A]">
                    Rincian Wilayah & Administrasi Desa
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                  <InfoItem label="Nama Desa" value={data.namaDesa} />

                  <InfoItem label="Kecamatan" value={data.kecamatan} />

                  <InfoItem label="Kabupaten" value={data.kabupaten} />

                  <InfoItem
                    label="Kelompok Bimbingan"
                    value={data.kelompokNama}
                    detail={`${data.jumlahMahasiswa} Mahasiswa (${data.periode})`}
                    icon={<Users size={12} />}
                  />

                  <InfoItem
                    label="Nama Kepala Desa"
                    value={data.namaKepalaDesa}
                    detail="5105020005"
                    icon={<UserRound size={12} />}
                  />

                  <InfoItem
                    label="Telepon / No. HP Kantor"
                    value={data.telpKepalaDesa}
                    icon={<Phone size={12} />}
                  />

                  <InfoItem
                    label="Koordinator Mahasiswa (Kordes)"
                    value={data.namaKoordinator}
                    detail={`NIM. ${data.nimKoordinator} • ${data.telpKoordinator}`}
                    icon={<GraduationCap size={12} />}
                  />

                  <InfoItem
                    label="Estimasi Jarak dari Kampus"
                    value="~82 km (Undiksha Singaraja)"
                    icon={<Navigation size={12} />}
                  />
                </div>

                <div className="mt-5">
                  <h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#52627A]">
                    Alamat Kantor Desa / Posko Utama
                  </h3>

                  <div className="flex gap-2 rounded-lg border border-[#B8CCFF] bg-[#F8FAFD] p-3">
                    <Building2
                      size={15}
                      className="mt-0.5 shrink-0 text-[#3569F6]"
                    />

                    <p className="text-[11px] leading-relaxed text-[#465670]">
                      {data.alamatKantorDesa} (Kompleks Balai Serbaguna Banjar
                      Dinas Kanginan).
                    </p>
                  </div>
                </div>
              </div>

              {/* Kolom Kanan: Peta Lokasi Posko Utama */}
              <div className="min-w-0">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#52627A]">
                    Peta Lokasi Posko Utama
                  </h3>

                  <span className="flex items-center gap-1 text-[9px] font-semibold text-emerald-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    GPS Akurat
                  </span>
                </div>

                <div className="relative h-[240px] overflow-hidden rounded-lg border border-[#B8CCFF] bg-[#e8edf3] shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
                  <MapBackground />

                  <div className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2">
                    <div className="mb-2 whitespace-nowrap rounded bg-[#172943] px-2.5 py-1 text-[10px] font-semibold text-white shadow-md">
                      Posko KKN Desa Bakas
                    </div>

                    <MapPin
                      size={31}
                      fill="#ef4444"
                      className="mx-auto text-red-600 drop-shadow-md"
                    />
                  </div>

                  <div className="absolute left-2 top-2 flex flex-col overflow-hidden rounded border border-[#B8CCFF] bg-white shadow-sm">
                    <button
                      type="button"
                      aria-label="Perbesar peta"
                      className="border-b border-[#E8EEF7] p-2 text-[#52627A] hover:bg-[#F4F7FC]"
                    >
                      <Plus size={14} />
                    </button>

                    <button
                      type="button"
                      aria-label="Perkecil peta"
                      className="p-2 text-[#52627A] hover:bg-[#F4F7FC]"
                    >
                      <Minus size={14} />
                    </button>
                  </div>

                  <div className="absolute bottom-2 right-2 flex items-center gap-2">
                    <button
                      type="button"
                      className="flex items-center gap-1 rounded border border-[#DCE5F1] bg-white px-2 py-1.5 text-[10px] font-semibold text-[#52627A] shadow-sm hover:bg-[#F4F7FC]"
                    >
                      <LocateFixed size={12} />
                      Pusatkan
                    </button>

                    <button
                      type="button"
                      aria-label="Perbesar tampilan peta"
                      className="rounded border border-[#DCE5F1] bg-white p-1.5 text-[#52627A] shadow-sm hover:bg-[#F4F7FC]"
                    >
                      <Maximize size={13} />
                    </button>
                  </div>

                  <div className="absolute bottom-1 left-2 text-[8px] text-[#71819B]">
                    Peta ilustrasi
                  </div>
                </div>

                <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-1.5 text-[10px] text-red-500">
                    <MapPin size={12} className="mt-0.5 shrink-0" />
                    <span>Lat: -8.58234, Long: 115.38921</span>
                  </div>

                  <p className="text-[10px] italic text-[#8291A8] sm:max-w-36.25">
                    Titik posko induk KKN Desa Bakas
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    window.open(
                      'https://www.google.com/maps/search/?api=1&query=-8.58234,115.38921',
                      '_blank',
                      'noopener,noreferrer',
                    )
                  }
                  className="mt-4 inline-flex h-9 w-full items-center justify-center gap-2 rounded-md border border-[#B8CCFF] bg-white px-4 text-[10px] font-semibold text-[#3569F6] shadow-sm transition hover:bg-[#EEF4FF]"
                >
                  Buka di Google Maps
                  <ArrowUpRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoItem({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-[9px] font-bold uppercase tracking-wider text-[#8291A8]">
        {label}
      </p>

      <div className="flex items-start gap-1.5">
        {icon && <span className="mt-0.5 shrink-0 text-[#8EA3C0]">{icon}</span>}

        <div className="min-w-0">
          <p className="wrap-break-word text-[11px] font-semibold text-[#172943]">
            {value}
          </p>

          {detail && (
            <p className="mt-0.5 text-[10px] text-[#71819B]">{detail}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function MapBackground() {
  return (
    <svg
      viewBox="0 0 500 320"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-label="Ilustrasi peta lokasi Desa Bakas"
    >
      <rect width="500" height="320" fill="#e8edf3" />

      <path
        d="M-30 35 L530 75 M-20 105 L520 140 M-20 205 L520 180 M20 300 L490 245"
        stroke="#ffffff"
        strokeWidth="8"
        fill="none"
      />

      <path
        d="M80 -20 L110 340 M220 -20 L245 340 M370 -20 L390 340"
        stroke="#ffffff"
        strokeWidth="6"
        fill="none"
      />

      <path
        d="M-20 70 L520 110 M-20 250 L520 210"
        stroke="#d4dce7"
        strokeWidth="1.5"
        fill="none"
      />

      <path
        d="M170 -20 L195 340 M300 -20 L320 340"
        stroke="#d4dce7"
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
}
