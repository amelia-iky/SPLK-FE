import { useState } from 'react';
import {
  Search,
  Plus,
  MapPin,
  BriefcaseBusiness,
  Users,
  Building2,
  CheckCircle2,
  ChevronDown,
  X,
  Pencil,
  Check,
} from 'lucide-react';

interface InternshipPlace {
  id: number;
  name: string;
  location: string;
  field: string;
  quota: number;
  filled: number;
  address?: string;
  website?: string;
  description?: string;
  status?: 'tersedia' | 'menunggu';
}

const initialPlaces: InternshipPlace[] = [
  {
    id: 1,
    name: 'PT. Teknologi Nusantara',
    location: 'Denpasar, Bali',
    field: 'Teknologi Informasi',
    quota: 10,
    filled: 5,
    address: 'Jl. Teknologi No. 10, Denpasar, Bali',
    status: 'tersedia',
  },
  {
    id: 2,
    name: 'Dinas Komunikasi dan Informatika',
    location: 'Singaraja, Bali',
    field: 'Teknologi Informasi',
    quota: 10,
    filled: 8,
    address: '',
    status: 'tersedia',
  },
  {
    id: 3,
    name: 'PT. Bali Digital Solution',
    location: 'Badung, Bali',
    field: 'Software Development',
    quota: 5,
    filled: 3,
    address: '',
    status: 'tersedia',
  },
];

export default function TempatMagang() {
  const [places, setPlaces] = useState<InternshipPlace[]>(initialPlaces);
  const [selectedPlace, setSelectedPlace] = useState<InternshipPlace | null>(
    null,
  );
  const [fixedPlace, setFixedPlace] = useState<InternshipPlace | null>(null);
  const [modal, setModal] = useState<'add' | 'select' | 'edit' | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    field: '',
    website: '',
    description: '',
  });

  // Filter berdasarkan nama, lokasi, dan bidang instansi
  const filteredPlaces = places.filter((place) => {
    const keyword = searchTerm.toLowerCase().trim();

    return (
      place.name.toLowerCase().includes(keyword) ||
      place.location.toLowerCase().includes(keyword) ||
      place.field.toLowerCase().includes(keyword)
    );
  });

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      city: '',
      field: '',
      website: '',
      description: '',
    });
  };

  const openAddModal = () => {
    resetForm();
    setModal('add');
  };

  const openEditModal = () => {
    if (!fixedPlace) return;

    setFormData({
      name: fixedPlace.name,
      address: fixedPlace.address || '',
      city: fixedPlace.location,
      field: fixedPlace.field,
      website: fixedPlace.website || '',
      description: fixedPlace.description || '',
    });

    setModal('edit');
  };

  const handleSelectPlace = (place: InternshipPlace) => {
    setSelectedPlace(place);
    setModal('select');
  };

  const handleAddPlace = () => {
    if (
      !formData.name.trim() ||
      !formData.address.trim() ||
      !formData.city.trim() ||
      !formData.field.trim()
    ) {
      alert(
        'Nama instansi, alamat, kota/kabupaten, dan bidang instansi wajib diisi.',
      );
      return;
    }

    const newPlace: InternshipPlace = {
      id: Date.now(),
      name: formData.name.trim(),
      location: formData.city.trim(),
      field: formData.field.trim(),
      quota: 5,
      filled: 0,
      address: formData.address.trim(),
      website: formData.website.trim(),
      description: formData.description.trim(),
      status: 'tersedia',
    };

    // Tempat baru langsung muncul di urutan paling atas
    setPlaces((prev) => [newPlace, ...prev]);
    setSearchTerm('');
    setModal(null);
    resetForm();
  };

  const handleFixPlace = () => {
    if (!selectedPlace) return;

    const fixed: InternshipPlace = {
      ...selectedPlace,
      status: 'menunggu',
    };

    setFixedPlace(fixed);
    setPlaces((prev) =>
      prev.map((place) => (place.id === fixed.id ? fixed : place)),
    );
    setSelectedPlace(null);
    setModal(null);
  };

  const handleEditPlace = () => {
    if (!fixedPlace) return;

    const updatedPlace: InternshipPlace = {
      ...fixedPlace,
      name: formData.name.trim(),
      location: formData.city.trim(),
      field: formData.field.trim(),
      address: formData.address.trim(),
      website: formData.website.trim(),
      description: formData.description.trim(),
      status: 'menunggu',
    };

    setPlaces((prev) =>
      prev.map((place) => (place.id === fixedPlace.id ? updatedPlace : place)),
    );
    setFixedPlace(updatedPlace);
    setModal(null);
  };

  const renderFormFields = () => (
    <div className="space-y-4">
      <div>
        <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
          Nama Instansi <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Masukkan nama instansi"
          className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
          Alamat Lengkap <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formData.address}
          onChange={(e) =>
            setFormData({ ...formData, address: e.target.value })
          }
          placeholder="Masukkan alamat lengkap instansi"
          className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
            Kota/Kabupaten <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.city}
            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
            placeholder="Masukkan kota/kabupaten"
            className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
            Bidang Instansi <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.field}
            onChange={(e) =>
              setFormData({ ...formData, field: e.target.value })
            }
            placeholder="Masukkan bidang instansi"
            className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
          Website
        </label>
        <input
          type="text"
          value={formData.website}
          onChange={(e) =>
            setFormData({ ...formData, website: e.target.value })
          }
          placeholder="https://website.com"
          className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
        />
      </div>

      <div className="border-t border-[#E8EEF7] pt-4">
        <h3 className="text-[12px] font-bold text-[#273750]">
          INFORMASI TAMBAHAN
        </h3>
        <p className="mt-0.5 text-[10px] text-[#71819B]">
          Tambahkan informasi tambahan apabila diperlukan.
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-[10px] font-semibold text-[#52627A]">
          Keterangan
        </label>
        <textarea
          rows={3}
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          placeholder="Tuliskan informasi tambahan apabila diperlukan..."
          className="w-full resize-none rounded-md border border-[#B8CCFF] bg-white p-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
        />
      </div>
    </div>
  );

  const renderFormModal = (isEdit: boolean) => (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) setModal(null);
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-[600px] flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between border-b border-[#E8EEF7] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
              <Building2 size={18} />
            </div>
            <div>
              <h2 className="text-[14px] font-bold text-[#172943]">
                {isEdit ? 'Ubah Data Tempat Magang' : 'Tambah Tempat Magang'}
              </h2>
              <p className="mt-0.5 text-[10px] text-[#8291A8]">
                {isEdit
                  ? 'Perbarui data tempat Magang Anda.'
                  : 'Lengkapi data instansi untuk mengajukan tempat Magang baru.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setModal(null)}
            aria-label="Tutup modal"
            className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]"
          >
            <X size={18} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mb-4">
            <h3 className="text-[12px] font-bold text-[#273750]">
              DATA TEMPAT MAGANG
            </h3>
            <p className="mt-0.5 text-[10px] text-[#71819B]">
              Masukkan informasi instansi tempat Anda akan melaksanakan Magang.
            </p>
          </div>
          {renderFormFields()}
        </div>

        <div className="flex shrink-0 justify-end gap-2 border-t border-[#E8EEF7] bg-white px-5 py-4">
          <button
            type="button"
            onClick={() => setModal(null)}
            className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={isEdit ? handleEditPlace : handleAddPlace}
            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
          >
            <Check size={15} />
            Simpan Data
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="mx-auto max-w-[1200px]">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Tempat Magang
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Cari atau tambahkan tempat pelaksanaan program Magang Anda.
          </p>
        </div>

        {fixedPlace ? (
          <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white p-5 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <Building2 size={20} />
                </div>
                <div>
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    {fixedPlace.name}
                  </h2>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#71819B]">
                    <MapPin size={13} className="text-[#8EA3C0]" />
                    <span>{fixedPlace.location}</span>
                  </div>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-semibold text-amber-600">
                <CheckCircle2 size={12} />
                Menunggu Validasi
              </span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-4 sm:grid-cols-2">
              <div>
                <p className="text-[10px] font-semibold text-[#8291A8]">
                  Alamat Instansi
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#273750]">
                  {fixedPlace.address || '-'}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-[#8291A8]">
                  Bidang Instansi
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#273750]">
                  {fixedPlace.field}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-[#8291A8]">
                  Periode Magang
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[#273750]">
                  24 Juli 2026 - 31 Desember 2026
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold text-[#8291A8]">
                  Status Validasi
                </p>
                <p className="mt-0.5 text-[11px] font-semibold text-amber-600">
                  Menunggu Validasi Operator
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end border-t border-[#EDF1F7] pt-4">
              <button
                type="button"
                onClick={openEditModal}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                <Pencil size={13} />
                Ubah Data
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* CARD PENCARIAN & TAMBAH */}
            <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="px-4 pb-3 pt-4 sm:px-5">
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Cari Tempat Magang
                </h2>
                <p className="mt-1 text-[11px] text-[#71819B]">
                  Temukan tempat Magang yang tersedia atau tambahkan tempat baru
                  jika belum terdaftar.
                </p>
              </div>

              <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
                <div className="flex h-9 w-full max-w-[520px] items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
                  <Search size={15} className="shrink-0 text-[#8EA3C0]" />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Cari nama instansi, lokasi, atau bidang..."
                    className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
                  />
                </div>

                <div className="sm:ml-auto">
                  <button
                    type="button"
                    onClick={openAddModal}
                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-3.5 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                  >
                    <Plus size={14} />
                    Tambah Tempat Magang
                  </button>
                </div>
              </div>
            </div>

            {/* CARD DAFTAR TEMPAT */}
            <div className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="flex flex-col gap-3 border-b border-[#E8EEF7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div>
                  <h2 className="text-[13px] font-bold text-[#172943]">
                    Tempat Magang Tersedia
                  </h2>
                  <p className="mt-0.5 text-[11px] text-[#71819B]">
                    Daftar instansi yang tersedia untuk program Magang.
                  </p>
                </div>
                <button
                  type="button"
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DCE5F1] bg-white px-2.5 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
                >
                  Semua Lokasi
                  <ChevronDown size={13} />
                </button>
              </div>

              {/* HASIL PENCARIAN */}
              <div className="space-y-3 p-4 sm:p-5">
                {filteredPlaces.length === 0 ? (
                  <div className="py-12 text-center">
                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3569F6]">
                      <Search size={22} />
                    </div>
                    <p className="text-[11px] font-semibold text-[#52627A]">
                      Tempat magang tidak ditemukan
                    </p>
                    <p className="mt-1 text-[10px] text-[#91A0B5]">
                      Coba gunakan kata kunci nama instansi, lokasi, atau bidang
                      lainnya.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      className="mt-3 text-[10px] font-semibold text-[#3569F6] transition hover:underline"
                    >
                      Hapus pencarian
                    </button>
                  </div>
                ) : (
                  filteredPlaces.map((place) => {
                    const percentage = Math.round(
                      (place.filled / place.quota) * 100,
                    );
                    const isSelected = selectedPlace?.id === place.id;

                    return (
                      <div
                        key={place.id}
                        className={`flex flex-col gap-4 rounded-lg border p-4 transition sm:flex-row sm:items-center ${
                          isSelected
                            ? 'border-[#3569F6] bg-[#F8FAFF] shadow-sm'
                            : 'border-[#DCE7F8] bg-white hover:border-[#B8CCFF] hover:bg-[#FCFDFF]'
                        }`}
                      >
                        <button
                          type="button"
                          aria-label={`Pilih ${place.name}`}
                          onClick={() => setSelectedPlace(place)}
                          className={`flex h-4 w-4 shrink-0 items-center justify-center self-start rounded-full border sm:self-auto ${
                            isSelected
                              ? 'border-[#3569F6]'
                              : 'border-[#B8CCFF]'
                          }`}
                        >
                          {isSelected && (
                            <span className="h-2 w-2 rounded-full bg-[#3569F6]" />
                          )}
                        </button>

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                          <Building2 size={18} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-[12px] font-bold text-[#172943]">
                            {place.name}
                          </h3>

                          <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] leading-5 text-[#71819B]">
                            <span className="flex items-center gap-1.5">
                              <MapPin size={12} className="text-[#8EA3C0]" />
                              {place.location}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <BriefcaseBusiness
                                size={12}
                                className="text-[#8EA3C0]"
                              />
                              {place.field}
                            </span>
                          </div>

                          <div className="mt-2 flex flex-wrap items-center gap-3">
                            <span className="flex items-center gap-1.5 text-[10px] text-[#71819B]">
                              <Users size={12} className="text-[#8EA3C0]" />
                              Kuota: {place.filled} / {place.quota} mahasiswa
                            </span>
                            <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#E7F0FC]">
                              <div
                                className="h-full rounded-full bg-[#3569F6]"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-3 self-end sm:self-auto">
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-600">
                            <CheckCircle2 size={12} className="mr-1 inline" />
                            Tersedia
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSelectPlace(place)}
                            className="inline-flex h-8 items-center rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            Pilih
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </>
        )}

        {/* MODAL TAMBAH */}
        {modal === 'add' && renderFormModal(false)}

        {/* MODAL UBAH */}
        {modal === 'edit' && fixedPlace && renderFormModal(true)}

        {/* MODAL PILIH TEMPAT */}
        {modal === 'select' && selectedPlace && (
          <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) setModal(null);
            }}
          >
            <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Building2 size={18} />
                  </div>
                  <div>
                    <h2 className="text-[14px] font-bold text-[#172943]">
                      Pilih Tempat Magang
                    </h2>
                    <p className="mt-0.5 text-[10px] text-[#8291A8]">
                      Pastikan tempat magang yang dipilih sudah sesuai.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  aria-label="Tutup modal"
                  className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-5">
                <div className="rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white border border-[#DCE7F8] text-[#3569F6]">
                      <Building2 size={18} />
                    </div>
                    <div>
                      <h3 className="text-[12px] font-bold text-[#172943]">
                        {selectedPlace.name}
                      </h3>
                      <p className="mt-1 text-[10px] text-[#71819B]">
                        {selectedPlace.location}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#71819B]">
                        {selectedPlace.field}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-[10px] leading-5 text-[#71819B]">
                  Dengan menyimpan pilihan ini, tempat magang akan ditetapkan
                  sebagai tempat magang Anda dan menunggu validasi operator.
                </p>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#E8EEF7] bg-white px-5 py-4">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleFixPlace}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                >
                  <Check size={15} />
                  Simpan Data
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
