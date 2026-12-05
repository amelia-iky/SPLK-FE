import { useEffect, useState } from 'react';
import {
  MapPin,
  CheckCircle2,
  Navigation,
  Phone,
  UserRound,
  Building2,
  Map,
  Maximize,
  Plus,
  Minus,
  LocateFixed,
  ArrowUpRight,
} from 'lucide-react';
import { kknService, pendaftaranService } from '../../../../services';

export default function TempatKKN() {
  const [namaDesa, setNamaDesa] = useState('Belum Ditentukan');
  const [alamatDesa, setAlamatDesa] = useState('-');
  const [kotaDesa, setKotaDesa] = useState('-');
  const [kepalaDesa, setKepalaDesa] = useState('-');
  const [kontakDesa, setKontakDesa] = useState('-');
  const [kelompokNama, setKelompokNama] = useState('-');
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const res = await pendaftaranService.list({
          jenis_program: 'kkn',
          limit: 10,
        });
        const first = res.data[0];
        if (!first) return;
        const detail = await pendaftaranService.getById(first.id);
        if (detail.tempat_program) {
          setNamaDesa(detail.tempat_program.nama);
          setAlamatDesa(detail.tempat_program.alamat || '-');
          setKotaDesa(detail.tempat_program.kota || '-');
          setConfirmed(true);
        }
        if (detail.pembimbing_lapangan) {
          setKepalaDesa(detail.pembimbing_lapangan.nama);
          setKontakDesa(detail.pembimbing_lapangan.kontak || '-');
        }
        if (detail.kelompok_kkn) {
          setKelompokNama(detail.kelompok_kkn.nama_kelompok);
          const klp = await kknService
            .getKelompok(detail.kelompok_kkn.id)
            .catch(() => null);
          if (klp) {
            setNamaDesa(klp.nama_tempat || detail.tempat_program?.nama || '-');
            if (klp.nama_pembimbing_lapangan) {
              setKepalaDesa(klp.nama_pembimbing_lapangan);
            }
          }
        }
      } catch {
        // biarkan nilai default kosong jika belum terdaftar
      }
    })();
  }, []);

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Informasi Penempatan KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Informasi tempat Anda akan melaksanakan program KKN.
          </p>
        </div>

        {/* CARD PENEMPATAN */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-4 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 border-b border-[#E8EEF7] pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <MapPin size={20} />
                </div>

                <div>
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    {namaDesa}
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#71819B]">
                    {kotaDesa} {kelompokNama !== '-' ? `• ${kelompokNama}` : ''}
                  </p>
                </div>
              </div>

              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-600">
                <CheckCircle2 size={12} />
                {confirmed ? 'Penempatan Terkonfirmasi' : 'Belum Ditempatkan'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_1fr]">
              <div className="min-w-0">
                <div className="mb-3">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#52627A]">
                    Rincian Wilayah & Administrasi Desa
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
                  <InfoItem label="Nama Desa" value={namaDesa} />

                  <InfoItem label="Kelompok KKN" value={kelompokNama} />

                  <InfoItem label="Wilayah / Kabupaten" value={kotaDesa} />

                  <InfoItem
                    label="Nama Kepala Desa"
                    value={kepalaDesa}
                    icon={<UserRound size={12} />}
                  />

                  <InfoItem
                    label="Telepon / No. HP Kantor"
                    value={kontakDesa}
                    icon={<Phone size={12} />}
                  />

                  <InfoItem
                    label="Alamat Lokasi"
                    value={alamatDesa}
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
                      Jl. Raya Bakas, Banjarangkan, Kabupaten Klungkung, Bali
                      80752 (Kompleks Balai Serbaguna Banjar Dinas Kanginan).
                    </p>
                  </div>
                </div>
              </div>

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

                  <p className="text-[10px] italic text-[#8291A8] sm:max-w-[145px]">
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
                  <Map size={14} />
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
        {icon && (
          <span className="mt-0.5 shrink-0 text-[#8EA3C0]">{icon}</span>
        )}

        <div className="min-w-0">
          <p className="break-words text-[11px] font-semibold text-[#172943]">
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
        d="M310 -20 C300 60 330 100 315 160 S350 260 335 340"
        stroke="#8dd9f6"
        strokeWidth="10"
        fill="none"
      />

      <path
        d="M310 -20 C300 60 330 100 315 160 S350 260 335 340"
        stroke="#bceafa"
        strokeWidth="5"
        fill="none"
      />

      <path
        d="M190 -20 C210 50 185 90 215 150 S200 260 230 340"
        stroke="#f5c78b"
        strokeWidth="7"
        fill="none"
      />

      <path
        d="M190 -20 C210 50 185 90 215 150 S200 260 230 340"
        stroke="#fff0d5"
        strokeWidth="3"
        fill="none"
      />

      <g fill="#d3dde8">
        <rect x="45" y="55" width="48" height="28" rx="4" />
        <rect x="115" y="175" width="62" height="36" rx="4" />
        <rect x="350" y="45" width="45" height="26" rx="4" />
        <rect x="390" y="205" width="70" height="35" rx="4" />
        <rect x="260" y="235" width="45" height="24" rx="4" />
        <rect x="75" y="235" width="36" height="30" rx="4" />
      </g>
    </svg>
  );
}
