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
  School,
} from 'lucide-react';
import { pendaftaranService } from '../../../../services';

export default function TempatAM() {
  const [schoolName, setSchoolName] = useState('Belum Ditentukan');
  const [schoolAddress, setSchoolAddress] = useState('-');
  const [schoolCity, setSchoolCity] = useState('-');
  const [schoolContact, setSchoolContact] = useState('-');
  const [kepsekName, setKepsekName] = useState('-');
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const res = await pendaftaranService.list({
          jenis_program: 'asistensi_mengajar',
          limit: 10,
        });
        const first = res.data[0];
        if (!first) return;
        const detail = await pendaftaranService.getById(first.id);
        if (detail.tempat_program) {
          setSchoolName(detail.tempat_program.nama);
          setSchoolAddress(detail.tempat_program.alamat || '-');
          setSchoolCity(detail.tempat_program.kota || '-');
          setConfirmed(true);
        }
        if (detail.pembimbing_lapangan) {
          setKepsekName(detail.pembimbing_lapangan.nama);
          setSchoolContact(detail.pembimbing_lapangan.kontak || '-');
        }
      } catch {
        // tetap tampilkan default
      }
    })();
  }, []);

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(schoolName)}`;

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Informasi Penempatan Asistensi Mengajar
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Informasi sekolah tempat Anda akan melaksanakan program Asistensi
            Mengajar.
          </p>
        </div>

        {/* CARD UTAMA */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          {/* HEADER CARD */}
          <div className="flex flex-col justify-between gap-3 border-b border-[#E8EEF7] px-4 py-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                <School size={21} />
              </div>
              <div>
                <h2 className="text-[13px] font-bold text-[#172943]">
                  {schoolName}
                </h2>
                <p className="mt-1 text-[11px] text-[#71819B]">
                  Sekolah Mitra Program Asistensi Mengajar
                </p>
              </div>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#ECFDF3] px-3 py-1.5 text-[10px] font-semibold text-emerald-600">
              <CheckCircle2 size={12} />
              {confirmed ? 'Penempatan Terkonfirmasi' : 'Belum Ditempatkan'}
            </span>
          </div>

          {/* ISI CARD */}
          <div className="flex flex-col gap-4 p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_1fr]">
              {/* RINCIAN SEKOLAH */}
              <div className="min-w-0">
                <div className="mb-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#8291A8]">
                    Rincian Sekolah dan Administrasi
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                  <InfoItem label="Nama Sekolah" value={schoolName} />

                  <InfoItem label="Wilayah / Kota" value={schoolCity} />

                  <InfoItem
                    label="Program"
                    value="Asistensi Mengajar"
                  />

                  <InfoItem
                    label="Guru Pamong / Pendamping"
                    value={kepsekName}
                    icon={<UserRound size={12} />}
                  />

                  <InfoItem
                    label="Telepon / No. HP Sekolah"
                    value={schoolContact}
                    icon={<Phone size={12} />}
                  />

                  <InfoItem
                    label="Lokasi Penempatan"
                    value={schoolCity}
                    icon={<Navigation size={12} />}
                  />
                </div>

                <div className="mt-5">
                  <h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-[#8291A8]">
                    Alamat Sekolah Mitra
                  </h3>

                  <div className="flex gap-2 rounded-lg border border-[#B8CCFF] bg-[#F8FAFF] p-3">
                    <Building2
                      size={15}
                      className="mt-0.5 shrink-0 text-[#71819B]"
                    />
                    <p className="text-[11px] leading-relaxed text-[#465670]">
                      {schoolAddress}
                    </p>
                  </div>
                </div>
              </div>

              {/* PETA */}
              <div className="min-w-0">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#8291A8]">
                    Peta Lokasi Sekolah
                  </h3>

                  <span className="flex items-center gap-1 text-[9px] font-medium text-[#3569F6]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#3569F6]" />
                    Lokasi Sekolah
                  </span>
                </div>

                <div className="relative h-[240px] overflow-hidden rounded-lg border border-[#B8CCFF] bg-[#e8edf3] shadow-[0_2px_5px_rgba(31,52,80,0.10)]">
                  <MapBackground />

                  <div className="absolute left-1/2 top-[43%] -translate-x-1/2 -translate-y-1/2">
                    <div className="mb-2 whitespace-nowrap rounded bg-[#172943] px-3 py-1.5 text-[10px] font-semibold text-white shadow-lg">
                      SMAN 1 Singaraja
                    </div>

                    <MapPin
                      size={31}
                      fill="#ef4444"
                      className="mx-auto text-red-600 drop-shadow-md"
                    />
                  </div>

                  <div className="absolute left-2 top-2 flex flex-col overflow-hidden rounded border border-[#B8CCFF] bg-white shadow-lg">
                    <button
                      type="button"
                      aria-label="Perbesar peta"
                      className="border-b border-[#DCE7F8] p-2 text-[#52627A] hover:bg-[#F4F7FC]"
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
                      onClick={() =>
                        window.open(mapsUrl, '_blank', 'noopener,noreferrer')
                      }
                      className="flex items-center gap-1 rounded bg-white px-2 py-1.5 text-[10px] text-[#52627A] shadow-lg hover:bg-[#F4F7FC]"
                    >
                      <LocateFixed size={12} />
                      Lihat lokasi
                    </button>

                    <button
                      type="button"
                      aria-label="Buka Google Maps"
                      onClick={() =>
                        window.open(mapsUrl, '_blank', 'noopener,noreferrer')
                      }
                      className="rounded bg-white p-1.5 text-[#52627A] shadow-lg hover:bg-[#F4F7FC]"
                    >
                      <Maximize size={13} />
                    </button>
                  </div>

                  <div className="absolute bottom-1 left-2 text-[8px] text-[#8291A8]">
                    Peta ilustrasi
                  </div>
                </div>

                <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                  <div className="flex items-start gap-1.5 text-[10px] text-[#71819B]">
                    <MapPin size={12} className="mt-0.5 shrink-0" />
                    <span>Singaraja, Kabupaten Buleleng, Bali</span>
                  </div>

                  <p className="text-[10px] italic text-[#8291A8] sm:max-w-[145px]">
                    Lokasi sekolah mitra Asistensi Mengajar
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    window.open(mapsUrl, '_blank', 'noopener,noreferrer')
                  }
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-[#B8CCFF] bg-white px-4 py-2.5 text-[11px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                >
                  <Map size={15} />
                  Buka di Google Maps
                  <ArrowUpRight size={14} />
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
      <p className="mb-1.5 text-[9px] font-bold uppercase tracking-wider text-[#8291A8]">
        {label}
      </p>

      <div className="flex items-start gap-1.5">
        {icon && <span className="mt-0.5 shrink-0 text-[#71819B]">{icon}</span>}

        <div className="min-w-0">
          <p className="break-words text-[11px] font-semibold text-[#273750]">
            {value}
          </p>

          {detail && (
            <p className="mt-1 text-[10px] text-[#71819B]">{detail}</p>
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
      aria-label="Ilustrasi peta sekolah"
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
