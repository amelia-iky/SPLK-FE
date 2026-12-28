import {
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  CircleAlert,
  Clock3,
  GraduationCap,
  Info,
  Mail,
  Pencil,
  Phone,
  Plus,
  Send,
  UserRound,
  X,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useCallback, useEffect, useState } from 'react';
import {
  ApiError,
  pendaftaranService,
  tempatService,
} from '../../../../services';

interface Mentor {
  id: number;
  tempatId?: number | null;
  name: string;
  position: string;
  company: string;
  email: string;
  phone: string;
  notes?: string;
}

type MentorForm = {
  name: string;
  position: string;
  company: string;
  email: string;
  phone: string;
  notes: string;
};

const emptyForm: MentorForm = {
  name: '',
  position: '',
  company: '',
  email: '',
  phone: '',
  notes: '',
};

export default function PendampingMagang() {
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [pendaftaranId, setPendaftaranId] = useState<number | null>(null);
  const [tempatId, setTempatId] = useState<number | null>(null);
  const [tempatNama, setTempatNama] = useState('-');
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [fixedMentor, setFixedMentor] = useState<Mentor | null>(null);

  const [modal, setModal] = useState<'add' | 'select' | 'edit' | null>(null);
  const [formData, setFormData] = useState<MentorForm>(emptyForm);

  const [verificationSent, setVerificationSent] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [emailVerified, setEmailVerified] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState('');
  const [countdown, setCountdown] = useState(45);
  const [showSuccess, setShowSuccess] = useState('');

  const loadMentors = useCallback(async () => {
    try {
      const [daftarRes, allMentorsRes] = await Promise.all([
        pendaftaranService.list({
          jenis_program: 'magang',
          limit: 10,
        }),
        tempatService.listAllMentorsMagang().catch(() => null),
      ]);

      const mappedAll: Mentor[] = (allMentorsRes?.data ?? []).map((m) => ({
        id: m.id,
        tempatId: m.id_tempat_program,
        name: m.nama,
        position: m.jabatan || 'Mentor Lapangan',
        company: m.nama_tempat || '-',
        email: m.email || '-',
        phone: m.kontak || '-',
      }));
      setMentors(mappedAll);

      const isReadOnlyMode =
        localStorage.getItem('program-readonly') === 'true' ||
        sessionStorage.getItem('program-readonly') === 'true';
      const first = isReadOnlyMode
        ? (daftarRes.data.find((d) => d.status === 'selesai') ??
          daftarRes.data[0])
        : (daftarRes.data.find((d) => d.status !== 'selesai') ?? null);
      if (!first) {
        setPendaftaranId(null);
        setFixedMentor(null);
        return;
      }
      setPendaftaranId(first.id);
      const detail = await pendaftaranService.getById(first.id);
      if (detail.tempat_program) {
        setTempatId(detail.tempat_program.id);
        setTempatNama(detail.tempat_program.nama);
      } else {
        setTempatId(null);
        setTempatNama('-');
      }
      if (detail.pembimbing_lapangan) {
        const matched = mappedAll.find(
          (m) => m.id === detail.pembimbing_lapangan?.id,
        );
        setFixedMentor(
          matched || {
            id: detail.pembimbing_lapangan.id,
            tempatId: detail.tempat_program?.id,
            name: detail.pembimbing_lapangan.nama,
            position: detail.pembimbing_lapangan.jabatan || 'Mentor Lapangan',
            company: detail.tempat_program?.nama || '-',
            email: '-',
            phone: detail.pembimbing_lapangan.kontak || '-',
          },
        );
      } else {
        setFixedMentor(null);
      }
    } catch {
      setMentors([]);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadMentors();
  }, [loadMentors]);

  const inputClass =
    'h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]';

  const labelClass = 'mb-1.5 block text-[10px] font-semibold text-[#52627A]';

  function resetForm() {
    setFormData(emptyForm);
    setVerificationSent(false);
    setVerificationCode('');
    setEmailVerified(false);
    setVerificationMessage('');
    setCountdown(45);
  }

  function openAddModal() {
    resetForm();
    setModal('add');
  }

  function openEditModal() {
    if (!fixedMentor) return;

    setFormData({
      name: fixedMentor.name,
      position: fixedMentor.position,
      company: fixedMentor.company,
      email: fixedMentor.email,
      phone: fixedMentor.phone,
      notes: fixedMentor.notes ?? '',
    });

    setVerificationSent(true);
    setEmailVerified(true);
    setVerificationMessage('Email mentor telah terverifikasi.');
    setModal('edit');
  }

  function closeModal() {
    setModal(null);
    setSelectedMentor(null);
    resetForm();
  }

  async function handleAddMentor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formData.name.trim()) {
      setVerificationMessage('Nama mentor wajib diisi.');
      return;
    }

    try {
      await tempatService.createPembimbingLapangan(tempatId ?? 0, {
        nama: formData.name.trim(),

        jabatan: formData.position.trim() || undefined,
        kontak: formData.phone.trim() || undefined,
      });
      await loadMentors();
      setShowSuccess('Mentor lapangan berhasil ditambahkan ke daftar pilihan.');
      closeModal();
    } catch (err) {
      setVerificationMessage(
        err instanceof ApiError
          ? err.message
          : `Gagal menambahkan mentor untuk ${tempatNama}.`,
      );
    }
  }

  function handleEditMentor(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fixedMentor) return;

    const updatedMentor: Mentor = {
      id: fixedMentor.id,
      ...formData,
    };

    setMentors((previous) =>
      previous.map((mentor) =>
        mentor.id === updatedMentor.id ? updatedMentor : mentor,
      ),
    );

    setFixedMentor(updatedMentor);
    setShowSuccess('Data mentor berhasil diperbarui.');
    closeModal();
  }

  async function handleSelectMentor() {
    if (!selectedMentor || !pendaftaranId) return;

    try {
      await pendaftaranService.setPenempatanMagang(pendaftaranId, {
        id_tempat_program: tempatId ?? selectedMentor.tempatId ?? 0,
        id_pembimbing_lapangan: selectedMentor.id,
      });
      await loadMentors();
      setSelectedMentor(null);
      setModal(null);
      setShowSuccess('Mentor berhasil dipilih.');
    } catch (err) {
      setShowSuccess(
        err instanceof ApiError ? err.message : 'Gagal memilih mentor.',
      );
    }
  }

  function sendVerificationCode() {
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setVerificationMessage('Masukkan alamat email mentor yang valid.');
      return;
    }

    setVerificationSent(true);
    setEmailVerified(false);
    setVerificationCode('');
    setCountdown(45);

    // Simulasi frontend: tidak mengirim email sungguhan.
    setVerificationMessage(
      'Simulasi: kode verifikasi contoh adalah 849201. Email belum benar-benar dikirim.',
    );
  }

  function checkVerificationCode() {
    if (!verificationSent) {
      setVerificationMessage('Kirim kode verifikasi terlebih dahulu.');
      return;
    }

    // Hanya untuk demonstrasi frontend.
    if (verificationCode.trim() === '849201') {
      setEmailVerified(true);
      setVerificationMessage('Email mentor berhasil diverifikasi (simulasi).');
    } else {
      setEmailVerified(false);
      setVerificationMessage('Kode verifikasi salah. Periksa kembali kode.');
    }
  }

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Pendamping Magang
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Informasi dosen pembimbing, mentor lapangan, dan dosen penguji
            selama pelaksanaan magang.
          </p>
        </div>

        {/* NOTIFIKASI TOAST */}
        {showSuccess && (
          <div
            role="status"
            className="fixed right-5 top-5 z-80 flex w-81.5 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-[#24334D]">
                Berhasil
              </p>
              <p className="mt-1 text-[11px] text-[#71819B]">{showSuccess}</p>
            </div>

            <button
              type="button"
              onClick={() => setShowSuccess('')}
              aria-label="Tutup notifikasi"
              className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* DOSEN PEMBIMBING */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                <GraduationCap size={18} />
              </div>
              <div>
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Dosen Pembimbing
                </h2>
                <p className="mt-0.5 text-[11px] text-[#71819B]">
                  Dosen pembimbing yang ditetapkan oleh sistem.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <h3 className="text-[12px] font-bold text-[#172943]">
                    Dr. I Made Arya Suyasa, S.Kom., M.Kom.
                  </h3>
                  <p className="mt-1 text-[10px] text-[#71819B]">
                    NIP. 198501012010121001
                  </p>
                </div>
                <span className="inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-600">
                  <CheckCircle2 size={12} />
                  Telah Ditentukan
                </span>
              </div>

              <div className="mt-4 grid gap-3 border-t border-[#EDF1F7] pt-3 sm:grid-cols-2">
                <div className="flex items-center gap-2 text-[10px] text-[#465670]">
                  <Phone size={13} className="text-[#8EA3C0]" />
                  081234567890
                </div>
                <div className="flex items-center gap-2 break-all text-[10px] text-[#465670]">
                  <Mail size={13} className="shrink-0 text-[#8EA3C0]" />
                  dosen.pembimbing@undiksha.ac.id
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* MENTOR LAPANGAN */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-3 border-b border-[#E8EEF7] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                <UserRound size={18} />
              </div>
              <div>
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Mentor Lapangan
                </h2>
                <p className="mt-0.5 text-[11px] text-[#71819B]">
                  Pilih mentor yang akan membimbing selama magang.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="items-center bg-[#3569F6] text-white transition hover:bg-[#2857E4] inline-flex h-9 min-w-35 justify-center gap-1.5 whitespace-nowrap rounded-md px-4 text-[11px] font-semibold"
            >
              <Plus size={14} />
              Tambah Mentor
            </button>
          </div>

          {fixedMentor ? (
            <div className="p-4 sm:p-5">
              <div className="rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <h3 className="text-[12px] font-bold text-[#172943]">
                      {fixedMentor.name}
                    </h3>
                    <p className="mt-1 text-[10px] text-[#71819B]">
                      {fixedMentor.position} • {fixedMentor.company}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={openEditModal}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                  >
                    <Pencil size={12} />
                    Ubah Data
                  </button>
                </div>

                <div className="mt-4 space-y-2 border-t border-[#EDF1F7] pt-3">
                  <div className="flex items-start gap-2 text-[10px] text-[#465670]">
                    <Mail
                      size={13}
                      className="mt-0.5 shrink-0 text-[#8EA3C0]"
                    />
                    <span className="break-all">{fixedMentor.email}</span>
                  </div>
                  <div className="flex items-start gap-2 text-[10px] text-[#465670]">
                    <Phone
                      size={13}
                      className="mt-0.5 shrink-0 text-[#8EA3C0]"
                    />
                    <span>{fixedMentor.phone}</span>
                  </div>
                  <div className="flex items-start gap-2 text-[10px] text-[#465670]">
                    <BriefcaseBusiness
                      size={13}
                      className="mt-0.5 shrink-0 text-[#8EA3C0]"
                    />
                    <span>{fixedMentor.company}</span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDF1F7] pt-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-semibold text-emerald-600">
                    <CheckCircle2 size={12} />
                    Mentor Dipilih
                  </span>
                  <button
                    type="button"
                    onClick={() => setFixedMentor(null)}
                    className="text-[10px] font-semibold text-[#3569F6] transition hover:underline"
                  >
                    Ganti Mentor
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3 p-4 sm:p-5">
              {mentors.map((mentor) => (
                <div
                  key={mentor.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#DCE7F8] bg-white p-4 transition hover:border-[#B8CCFF] hover:bg-[#FCFDFF] sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                      <UserRound size={18} />
                    </div>
                    <div>
                      <h3 className="text-[12px] font-bold text-[#172943]">
                        {mentor.name}
                      </h3>
                      <p className="mt-1 text-[10px] text-[#71819B]">
                        {mentor.position} • {mentor.company}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMentor(mentor);
                      setModal('select');
                    }}
                    className="inline-flex h-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white px-3.5 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF] sm:w-auto"
                  >
                    Pilih Mentor
                  </button>
                </div>
              ))}

              {mentors.length === 0 && (
                <div className="py-10 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3569F6]">
                    <UserRound size={22} />
                  </div>
                  <p className="text-[11px] font-semibold text-[#52627A]">
                    Belum ada data mentor
                  </p>
                  <p className="mt-1 text-[10px] text-[#91A0B5]">
                    Klik Tambah Mentor untuk menambahkan data.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* DOSEN PENGUJI */}
        <div className="rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                <GraduationCap size={18} />
              </div>
              <div>
                <h2 className="text-[13px] font-bold text-[#172943]">
                  Dosen Penguji
                </h2>
                <p className="mt-0.5 text-[11px] text-[#71819B]">
                  Informasi dosen penguji kegiatan magang.
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <div className="rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <Info size={18} />
                </div>
                <div>
                  <h3 className="text-[12px] font-bold text-[#172943]">
                    Dosen Penguji Belum Ditentukan
                  </h3>
                  <p className="mt-1 text-[10px] leading-5 text-[#71819B]">
                    Informasi dosen penguji akan ditampilkan setelah penetapan
                    dilakukan oleh pihak program studi.
                  </p>
                </div>
              </div>
              <div className="mt-4 border-t border-[#EDF1F7] pt-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-[9px] font-semibold text-amber-600">
                  <Info size={12} />
                  Menunggu Penetapan
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {modal === 'add' && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-120 flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#E8EEF7] bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <UserRound size={18} />
                </div>
                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    Tambah Mentor Lapangan
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#8291A8]">
                    Masukkan data mentor dari instansi tempat Anda melaksanakan
                    Magang.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleAddMentor}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                <div>
                  <h3 className="mb-3 text-[12px] font-bold text-[#273750]">
                    Data Mentor Lapangan
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label className={labelClass}>
                        Nama Mentor <span className="text-red-500">*</span>
                      </label>
                      <input
                        required
                        value={formData.name}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            name: event.target.value,
                          })
                        }
                        placeholder="Masukkan nama lengkap mentor"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Jabatan <span className="text-red-500">*</span>
                      </label>
                      <input
                        required
                        value={formData.position}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            position: event.target.value,
                          })
                        }
                        placeholder="Contoh: Software Engineer"
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelClass}>
                          Email Mentor <span className="text-red-500">*</span>
                        </label>
                        <input
                          required
                          type="email"
                          value={formData.email}
                          onChange={(event) => {
                            setFormData({
                              ...formData,
                              email: event.target.value,
                            });
                            setEmailVerified(false);
                            setVerificationSent(false);
                            setVerificationMessage('');
                          }}
                          placeholder="mentor@perusahaan.com"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          No. Handphone <span className="text-red-500">*</span>
                        </label>
                        <input
                          required
                          type="tel"
                          value={formData.phone}
                          onChange={(event) =>
                            setFormData({
                              ...formData,
                              phone: event.target.value,
                            })
                          }
                          placeholder="081234567890"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Instansi Magang</label>
                      <input
                        value={formData.company}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            company: event.target.value,
                          })
                        }
                        placeholder="Nama instansi tempat magang"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Keterangan Tambahan</label>
                      <textarea
                        value={formData.notes}
                        onChange={(event) =>
                          setFormData({
                            ...formData,
                            notes: event.target.value,
                          })
                        }
                        rows={2}
                        placeholder="Tambahkan informasi mentor jika diperlukan."
                        className="w-full resize-none rounded-md border border-[#B8CCFF] bg-white p-2.5 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#E8EEF7] pt-4">
                  <h3 className="mb-1 text-[12px] font-bold text-[#273750]">
                    Verifikasi Email Mentor
                  </h3>
                  <p className="mb-3 text-[10px] leading-5 text-[#71819B]">
                    Klik tombol di bawah untuk mengirim kode verifikasi ke email
                    mentor. Pada versi ini, proses verifikasi masih berupa
                    simulasi.
                  </p>

                  <div className="rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-3.5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div className="flex min-w-0 items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                          <Mail size={15} />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold text-[#8291A8]">
                            Alamat Email Tujuan:
                          </p>
                          <p className="break-all text-[11px] font-medium text-[#273750]">
                            {formData.email || 'Belum ada email'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={sendVerificationCode}
                        disabled={
                          verificationSent && !emailVerified && countdown > 0
                        }
                        className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-3 text-[10px] font-semibold text-white transition hover:bg-[#2857E4] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Send size={12} />
                        Kirim Kode
                      </button>
                    </div>

                    {verificationSent && (
                      <div className="mt-3 flex items-start gap-2 rounded-md border border-blue-100 bg-[#EEF4FF] p-2.5 text-[10px] leading-5 text-[#3569F6]">
                        <Info size={13} className="mt-0.5 shrink-0" />
                        <p>
                          Kode verifikasi simulasi: <strong>849201</strong>.
                          Tidak ada email sungguhan yang dikirim.
                        </p>
                      </div>
                    )}

                    <div className="mt-3">
                      <label className={labelClass}>
                        Kode Verifikasi <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-2">
                        <input
                          value={verificationCode}
                          onChange={(event) =>
                            setVerificationCode(
                              event.target.value.replace(/\D/g, '').slice(0, 6),
                            )
                          }
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="Masukkan 6 digit kode"
                          className={`${inputClass} min-w-0`}
                        />
                        <button
                          type="button"
                          onClick={checkVerificationCode}
                          className="shrink-0 rounded-md border border-[#DCE5F1] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
                        >
                          Cek Kode
                        </button>
                      </div>
                    </div>

                    {verificationMessage && (
                      <div
                        className={`mt-3 flex items-start gap-2 rounded-md border p-2.5 text-[10px] leading-5 ${
                          emailVerified
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-blue-100 bg-[#EEF4FF] text-[#3569F6]'
                        }`}
                      >
                        {emailVerified ? (
                          <BadgeCheck size={14} className="mt-0.5 shrink-0" />
                        ) : (
                          <CircleAlert size={14} className="mt-0.5 shrink-0" />
                        )}
                        <p>{verificationMessage}</p>
                      </div>
                    )}

                    {emailVerified && (
                      <div className="mt-3 flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-2.5 text-[10px] font-semibold text-emerald-700">
                        <CheckCircle2 size={14} />
                        Email mentor terverifikasi (simulasi).
                      </div>
                    )}

                    {verificationSent && !emailVerified && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#71819B]">
                        <span className="flex items-center gap-1">
                          <Clock3 size={12} />
                          Simulasi waktu kirim ulang: {countdown} detik
                        </span>
                        <button
                          type="button"
                          disabled={countdown > 0}
                          onClick={() => {
                            setCountdown(45);
                            setVerificationMessage(
                              'Kode simulasi siap digunakan kembali: 849201.',
                            );
                          }}
                          className="text-[10px] font-semibold text-[#3569F6] transition hover:underline disabled:cursor-not-allowed disabled:text-[#8291A8]"
                        >
                          Kirim Ulang Kode
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#E8EEF7] bg-white px-5 py-4">
                <p className="text-[10px] text-[#8291A8]">
                  <span className="text-red-500">*</span> Wajib diisi
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4] justify-center gap-1.5"
                  >
                    <Check size={14} />
                    Simpan Mentor
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {modal === 'select' && selectedMentor && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedMentor(null);
              setModal(null);
            }
          }}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <UserRound size={18} />
                </div>
                <h2 className="text-[14px] font-bold text-[#172943]">
                  Pilih Mentor
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedMentor(null);
                  setModal(null);
                }}
                aria-label="Tutup modal"
                className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5">
              <p className="text-[11px] leading-5 text-[#71819B]">
                Apakah kamu yakin ingin memilih mentor berikut?
              </p>
              <div className="mt-3 rounded-lg border border-[#DCE7F8] bg-[#F8FAFF] p-4">
                <h3 className="text-[12px] font-bold text-[#172943]">
                  {selectedMentor.name}
                </h3>
                <p className="mt-1 text-[10px] text-[#71819B]">
                  {selectedMentor.position} • {selectedMentor.company}
                </p>
                <div className="mt-3 space-y-1.5 border-t border-[#EDF1F7] pt-3 text-[10px] text-[#465670]">
                  <p className="break-all">Email: {selectedMentor.email}</p>
                  <p>Telepon: {selectedMentor.phone}</p>
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-[#E8EEF7] pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMentor(null);
                    setModal(null);
                  }}
                  className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSelectMentor}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                >
                  <CheckCircle2 size={13} />
                  Ya, Pilih Mentor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modal === 'edit' && fixedMentor && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between border-b border-[#E8EEF7] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <UserRound size={18} />
                </div>
                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    Ubah Data Mentor
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#8291A8]">
                    Perbarui informasi mentor yang dipilih.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleEditMentor}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                <div>
                  <label className={labelClass}>Nama Lengkap</label>
                  <input
                    required
                    value={formData.name}
                    onChange={(event) =>
                      setFormData({ ...formData, name: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Jabatan</label>
                  <input
                    required
                    value={formData.position}
                    onChange={(event) =>
                      setFormData({ ...formData, position: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Nama Instansi</label>
                  <input
                    required
                    value={formData.company}
                    onChange={(event) =>
                      setFormData({ ...formData, company: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Email</label>
                  <input
                    required
                    type="email"
                    value={formData.email}
                    onChange={(event) =>
                      setFormData({ ...formData, email: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Nomor Telepon</label>
                  <input
                    required
                    type="tel"
                    value={formData.phone}
                    onChange={(event) =>
                      setFormData({ ...formData, phone: event.target.value })
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Keterangan Tambahan</label>
                  <textarea
                    value={formData.notes}
                    onChange={(event) =>
                      setFormData({ ...formData, notes: event.target.value })
                    }
                    rows={2}
                    className="w-full resize-none rounded-md border border-[#B8CCFF] bg-white p-2.5 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
                  />
                </div>
              </div>

              <div className="flex shrink-0 justify-end gap-2 border-t border-[#E8EEF7] bg-white px-5 py-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-9 rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4] justify-center gap-1.5"
                >
                  <Check size={14} />
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
