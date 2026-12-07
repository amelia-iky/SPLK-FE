import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import {
  UserRound,
  Mail,
  ShieldCheck,
  Pencil,
  Check,
  X,
  Upload,
  CheckCircle2,
  RefreshCw,
  Phone,
  BookOpen,
  Building2,
  AlertCircle,
  Hash,
} from 'lucide-react';
import type { GuruAMProfileData } from '../Dashboard/DashboardGuruAM';
import { ApiError, authService } from '../../../../services';

const LOCAL_STORAGE_KEY = 'guru_am_profile';
const SESSION_STORAGE_KEY = 'guru-profile';

const defaultGuruProfileAM: GuruAMProfileData = {
  fullName: 'Dra. Ni Ketut Sekarini, M.Pd.',
  nip: '197508122003122001',
  nuptk: '4845753655300022',
  school: 'SD Negeri 2 Kalibukbuk',
  subject: 'Guru Kelas / Tematik SD',
  email: 'sekarini.pamong@undiksha.ac.id',
  phone: '081238901234',
  photo: '',
};

const getInitialData = (): GuruAMProfileData => {
  try {
    const savedLocal = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedLocal) {
      return { ...defaultGuruProfileAM, ...JSON.parse(savedLocal) };
    }
  } catch (error) {
    console.error('Gagal membaca profil guru AM dari localStorage:', error);
  }

  try {
    const savedSession = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (savedSession) {
      return { ...defaultGuruProfileAM, ...JSON.parse(savedSession) };
    }
  } catch (error) {
    console.error('Gagal membaca profil guru AM dari sessionStorage:', error);
  }

  return defaultGuruProfileAM;
};

export default function ProfileGuruAM() {
  const [guruInfo, setGuruInfo] = useState<GuruAMProfileData>(getInitialData);
  const [savedProfile, setSavedProfile] =
    useState<GuruAMProfileData>(getInitialData);
  const [isEditing, setIsEditing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (field: keyof GuruAMProfileData, value: string) => {
    setGuruInfo((prev) => ({
      ...prev,
      [field]: value,
    }));
    setError('');
    setMessage('');
  };

  const handleEdit = () => {
    setSavedProfile({ ...guruInfo });
    setIsEditing(true);
    setMessage('');
    setError('');
  };

  const handleCancel = () => {
    setGuruInfo({ ...savedProfile });
    setIsEditing(false);
    setError('');
    setMessage('');
  };

  const handlePhotoUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Pilih file gambar yang valid.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran foto maksimal 5 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setGuruInfo((prev) => ({ ...prev, photo: reader.result as string }));
      }
    };
    reader.onerror = () => {
      setError('Foto profil gagal dibaca.');
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!guruInfo.fullName.trim()) {
      setError('Nama lengkap tidak boleh kosong.');
      return;
    }

    if (!guruInfo.nip.trim()) {
      setError('NIP tidak boleh kosong.');
      return;
    }

    if (!guruInfo.email.trim()) {
      setError('Email tidak boleh kosong.');
      return;
    }

    try {
      const updatedProfile: GuruAMProfileData = {
        ...guruInfo,
        fullName: guruInfo.fullName.trim(),
        nip: guruInfo.nip.trim(),
        nuptk: guruInfo.nuptk.trim(),
        email: guruInfo.email.trim(),
        phone: guruInfo.phone.trim(),
        subject: guruInfo.subject.trim(),
        school: guruInfo.school.trim(),
      };

      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedProfile));
      sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(updatedProfile),
      );
      sessionStorage.setItem('user-name', updatedProfile.fullName);
      sessionStorage.setItem('user-email', updatedProfile.email);

      setGuruInfo(updatedProfile);
      setSavedProfile({ ...updatedProfile });
      setIsEditing(false);
      setError('');
      setMessage('Profil Guru Pamong Asistensi Mengajar berhasil diperbarui.');
    } catch (err) {
      console.error('Gagal menyimpan profil guru AM:', err);
      setError('Gagal menyimpan profil. Silakan coba kembali.');
    }
  };

  const syncFromApi = useCallback(async (notifyOnDone = false) => {
    setIsSyncing(true);
    if (notifyOnDone) {
      setMessage('');
      setError('');
    }
    try {
      const me = await authService.getMe();
      setGuruInfo((prev) => {
        const next: GuruAMProfileData = {
          ...prev,
          fullName: prev.fullName || me.username,
          email: me.email || prev.email,
        };
        setSavedProfile(next);
        return next;
      });
      if (notifyOnDone) {
        setMessage('Data profil berhasil disinkronkan dari server.');
      }
    } catch (err) {
      if (notifyOnDone) {
        setError(
          err instanceof ApiError
            ? err.message
            : 'Gagal menyinkronkan profil dari server.',
        );
      }
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) {
        return syncFromApi(false);
      }
    });
    return () => {
      active = false;
    };
  }, [syncFromApi]);

  const handleSync = () => {
    void syncFromApi(true);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] p-4 sm:p-6 lg:p-8">
      <div className="w-full space-y-6">
        {/* Judul Halaman */}
        <header>
          <h1 className="mt-2 text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Profil Saya
          </h1>
          <p className="mt-1 text-sm text-[#71819B]">
            Lihat dan kelola informasi profil Guru Pamong Asistensi Mengajar
            (AM).
          </p>
        </header>

        {/* Notifikasi Berhasil */}
        {message && (
          <div
            role="status"
            className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 size={18} />
              {message}
            </span>

            <button
              type="button"
              onClick={() => setMessage('')}
              aria-label="Tutup pemberitahuan"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Notifikasi Error */}
        {error && (
          <div
            role="alert"
            className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span className="flex items-center gap-2">
              <AlertCircle size={18} />
              {error}
            </span>

            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Tutup pemberitahuan"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <form onSubmit={handleSave}>
          {/* Card Informasi Profil Guru */}
          <section className="overflow-hidden rounded-xl border border-blue-300 bg-white shadow-[0_4px_10px_rgba(15,23,42,0.10)]">
            {/* Header Card + Sinkronisasi */}
            <div className="flex flex-col gap-3 border-b border-blue-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h2 className="text-sm font-bold text-[#172943]">
                  Informasi Profil Guru Pamong Asistensi Mengajar
                </h2>
                <p className="mt-1 text-xs text-[#71819B]">
                  Data diri, identitas sekolah, dan kontak Guru Pamong AM.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSync}
                disabled={isSyncing}
                className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-md bg-[#3569F6] px-4 text-xs font-medium text-white shadow-sm transition hover:bg-[#2857E4] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
              >
                <RefreshCw
                  size={13}
                  className={isSyncing ? 'animate-spin' : ''}
                />
                {isSyncing ? 'Menyinkronkan...' : 'Sinkronisasi'}
              </button>
            </div>

            <div className="p-5 sm:p-6">
              {/* Foto dan Identitas Guru */}
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="h-28 w-28 shrink-0">
                  {guruInfo.photo ? (
                    <img
                      src={guruInfo.photo}
                      alt="Foto profil Guru AM"
                      className="h-28 w-28 rounded-full border-4 border-blue-100 object-cover"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-600">
                      <UserRound size={48} strokeWidth={1.5} />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-xl font-bold text-[#172943]">
                    {guruInfo.fullName || 'Dra. Ni Ketut Sekarini, M.Pd.'}
                  </h3>

                  <p className="mt-1 text-sm text-[#71819B]">
                    NIP: {guruInfo.nip || '-'}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {guruInfo.email || '-'}
                  </p>

                  {/* Badge Peran Guru */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                      <CheckCircle2 size={13} />
                      Guru Pamong Asistensi Mengajar
                    </span>
                  </div>

                  {isEditing && (
                    <div className="mt-3">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handlePhotoUpload}
                        className="hidden"
                      />

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50"
                      >
                        <Upload size={15} />
                        Unggah Foto
                      </button>

                      <p className="mt-2 text-[11px] text-slate-400">
                        JPG, PNG, atau WEBP. Maksimal 5 MB.
                      </p>
                    </div>
                  )}
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={handleEdit}
                    className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 sm:self-center"
                  >
                    <Pencil size={15} />
                    Edit Profil
                  </button>
                )}
              </div>

              <div className="my-6 border-t border-blue-100" />

              {/* Detail Informasi Guru */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {/* Nama Lengkap */}
                <div>
                  <label
                    htmlFor="guru-fullName"
                    className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <UserRound size={15} className="text-blue-500" />
                    Nama Lengkap Guru
                  </label>

                  {isEditing ? (
                    <input
                      id="guru-fullName"
                      type="text"
                      value={guruInfo.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                      required
                      placeholder="Masukkan nama lengkap beserta gelar"
                      className="w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  ) : (
                    <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                      {guruInfo.fullName || '-'}
                    </div>
                  )}
                </div>

                {/* NIP */}
                <div>
                  <label
                    htmlFor="guru-nip"
                    className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <Hash size={15} className="text-blue-500" />
                    Nomor Induk Pegawai (NIP)
                  </label>

                  {isEditing ? (
                    <input
                      id="guru-nip"
                      type="text"
                      value={guruInfo.nip}
                      onChange={(e) => handleChange('nip', e.target.value)}
                      required
                      placeholder="Masukkan 18 digit NIP"
                      className="w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  ) : (
                    <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                      {guruInfo.nip || '-'}
                    </div>
                  )}
                </div>

                {/* NUPTK */}
                <div>
                  <label
                    htmlFor="guru-nuptk"
                    className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <ShieldCheck size={15} className="text-blue-500" />
                    NUPTK
                  </label>

                  {isEditing ? (
                    <input
                      id="guru-nuptk"
                      type="text"
                      value={guruInfo.nuptk}
                      onChange={(e) => handleChange('nuptk', e.target.value)}
                      placeholder="Masukkan NUPTK"
                      className="w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  ) : (
                    <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                      {guruInfo.nuptk || '-'}
                    </div>
                  )}
                </div>

                {/* Mata Pelajaran / Bidang Studi */}
                <div>
                  <label
                    htmlFor="guru-subject"
                    className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <BookOpen size={15} className="text-blue-500" />
                    Mata Pelajaran / Bidang Studi
                  </label>

                  {isEditing ? (
                    <input
                      id="guru-subject"
                      type="text"
                      value={guruInfo.subject}
                      onChange={(e) => handleChange('subject', e.target.value)}
                      placeholder="Contoh: Guru Kelas / Tematik SD"
                      className="w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  ) : (
                    <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                      {guruInfo.subject || '-'}
                    </div>
                  )}
                </div>

                {/* Sekolah Mitra */}
                <div>
                  <label
                    htmlFor="guru-school"
                    className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <Building2 size={15} className="text-blue-500" />
                    Sekolah Mitra
                  </label>

                  {isEditing ? (
                    <input
                      id="guru-school"
                      type="text"
                      value={guruInfo.school}
                      onChange={(e) => handleChange('school', e.target.value)}
                      placeholder="Contoh: SD Negeri 2 Kalibukbuk"
                      className="w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  ) : (
                    <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                      {guruInfo.school || '-'}
                    </div>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="guru-email"
                    className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <Mail size={15} className="text-blue-500" />
                    Alamat Email
                  </label>

                  {isEditing ? (
                    <input
                      id="guru-email"
                      type="email"
                      value={guruInfo.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      required
                      placeholder="email@undiksha.ac.id"
                      className="w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  ) : (
                    <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                      {guruInfo.email || '-'}
                    </div>
                  )}
                </div>

                {/* No. Telepon */}
                <div>
                  <label
                    htmlFor="guru-phone"
                    className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <Phone size={15} className="text-blue-500" />
                    Nomor WhatsApp / Telepon
                  </label>

                  {isEditing ? (
                    <input
                      id="guru-phone"
                      type="tel"
                      value={guruInfo.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="081234567890"
                      className="w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  ) : (
                    <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                      {guruInfo.phone || '-'}
                    </div>
                  )}
                </div>

                {/* Peran Sistem (Read-Only) */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                    <ShieldCheck size={15} className="text-blue-500" />
                    Peran Penugasan
                  </label>
                  <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                    Guru Pamong (Asistensi Mengajar)
                  </div>
                </div>
              </div>

              {/* Tombol Simpan & Batal ketika Mode Edit */}
              {isEditing && (
                <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-blue-100 pt-5 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <X size={15} />
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#3569F6] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#2857E4]"
                  >
                    <Check size={14} />
                    Simpan Perubahan
                  </button>
                </div>
              )}
            </div>
          </section>
        </form>
      </div>
    </div>
  );
}
