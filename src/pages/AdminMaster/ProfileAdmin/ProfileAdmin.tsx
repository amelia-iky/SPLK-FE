import { useEffect, useRef, useState } from 'react';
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
  AtSign,
  AlertCircle,
} from 'lucide-react';
import { ApiError, authService } from '../../../services';

export interface AdminProfileData {
  fullName: string;
  username: string;
  email: string;
  roleLabel: string;
  photo: string;
}

const LOCAL_STORAGE_KEY = 'admin_profile_data';
const SESSION_STORAGE_KEY = 'admin-profile';

const getDefaultAdminProfile = (): AdminProfileData => {
  const activeProgram =
    sessionStorage.getItem('operator-program') ||
    sessionStorage.getItem('admin-program');
  const userRole =
    sessionStorage.getItem('user-role') || localStorage.getItem('user-role');

  const resolveDefaults = (): { username: string; roleLabel: string } => {
    if (userRole === 'admin') {
      return {
        username: 'admin.master',
        roleLabel: 'Administrator Master Data',
      };
    }
    if (activeProgram === 'am') {
      return {
        username: 'operator.am',
        roleLabel: 'Operator Asistensi Mengajar',
      };
    }
    if (activeProgram === 'kkn') {
      return {
        username: 'operator.kkn',
        roleLabel: 'Operator KKN',
      };
    }
    return {
      username: 'operator.magang',
      roleLabel: 'Operator Magang',
    };
  };

  const { username: defaultUsername, roleLabel: defaultRoleLabel } =
    resolveDefaults();

  return {
    fullName: sessionStorage.getItem('user-name') || defaultUsername,
    username: defaultUsername,
    email:
      sessionStorage.getItem('user-email') ||
      `${defaultUsername}@undiksha.ac.id`,
    roleLabel: defaultRoleLabel,
    photo: '',
  };
};

const getInitialData = (): AdminProfileData => {
  const fallback = getDefaultAdminProfile();

  try {
    const savedLocal = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (savedLocal) {
      return { ...fallback, ...JSON.parse(savedLocal) };
    }
  } catch (error) {
    console.error('Gagal membaca profil admin dari localStorage:', error);
  }

  try {
    const savedSession = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (savedSession) {
      return { ...fallback, ...JSON.parse(savedSession) };
    }
  } catch (error) {
    console.error('Gagal membaca profil admin dari sessionStorage:', error);
  }

  return fallback;
};

export default function ProfilAdmin() {
  const [adminInfo, setAdminInfo] = useState<AdminProfileData>(getInitialData);
  const [savedProfile, setSavedProfile] =
    useState<AdminProfileData>(getInitialData);
  const [isEditing, setIsEditing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (field: keyof AdminProfileData, value: string) => {
    setAdminInfo((prev) => ({
      ...prev,
      [field]: value,
    }));
    setError('');
    setMessage('');
  };

  const handleEdit = () => {
    setSavedProfile({ ...adminInfo });
    setIsEditing(true);
    setMessage('');
    setError('');
  };

  const handleCancel = () => {
    setAdminInfo({ ...savedProfile });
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
        setAdminInfo((prev) => ({ ...prev, photo: reader.result as string }));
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

    if (!adminInfo.fullName.trim()) {
      setError('Nama lengkap tidak boleh kosong.');
      return;
    }

    if (!adminInfo.username.trim()) {
      setError('Username tidak boleh kosong.');
      return;
    }

    if (!adminInfo.email.trim()) {
      setError('Email tidak boleh kosong.');
      return;
    }

    try {
      const updatedProfile: AdminProfileData = {
        ...adminInfo,
        fullName: adminInfo.fullName.trim(),
        username: adminInfo.username.trim(),
        email: adminInfo.email.trim(),
      };

      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedProfile));
      sessionStorage.setItem(
        SESSION_STORAGE_KEY,
        JSON.stringify(updatedProfile),
      );
      sessionStorage.setItem('user-name', updatedProfile.fullName);
      sessionStorage.setItem('user-email', updatedProfile.email);

      setAdminInfo(updatedProfile);
      setSavedProfile({ ...updatedProfile });
      setIsEditing(false);
      setError('');
      setMessage('Profil administrator berhasil diperbarui.');
    } catch (err) {
      console.error('Gagal menyimpan profil administrator:', err);
      setError('Gagal menyimpan profil. Silakan coba kembali.');
    }
  };

  const syncFromApi = async (notifyOnDone = false) => {
    setIsSyncing(true);
    if (notifyOnDone) {
      setMessage('');
      setError('');
    }
    try {
      const me = await authService.getMe();
      setAdminInfo((prev) => {
        const nextUsername = me.username || prev.username;
        const next: AdminProfileData = {
          ...prev,
          fullName: prev.fullName || nextUsername,
          username: nextUsername,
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
        if (err instanceof ApiError) {
          setError(err.message);
        } else if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Gagal menyinkronkan profil dari server.');
        }
      }
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadInitialProfile = async () => {
      try {
        const me = await authService.getMe();
        if (!active) return;

        setAdminInfo((prev) => {
          const nextUsername = me.username || prev.username;
          const next: AdminProfileData = {
            ...prev,
            fullName: prev.fullName || nextUsername,
            username: nextUsername,
            email: me.email || prev.email,
          };
          setSavedProfile(next);
          return next;
        });
      } catch {
        // Abaikan jika gagal saat mount awal
      }
    };

    void loadInitialProfile();

    return () => {
      active = false;
    };
  }, []);

  const handleSync = () => {
    void syncFromApi(true);
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] p-4 sm:p-6 lg:p-8">
      <div className="w-full space-y-6">
        <header>
          <h1 className="mt-2 text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Profil Saya
          </h1>
          <p className="mt-1 text-sm text-[#71819B]">
            Lihat dan kelola informasi profil administrator.
          </p>
        </header>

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
          <section className="overflow-hidden rounded-xl border border-blue-300 bg-white shadow-[0_4px_10px_rgba(15,23,42,0.10)]">
            <div className="flex flex-col gap-3 border-b border-blue-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h2 className="text-sm font-bold text-[#172943]">
                  Informasi Administrator
                </h2>
                <p className="mt-1 text-xs text-[#71819B]">
                  Data diri dan identitas akun administrator.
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
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="h-28 w-28 shrink-0">
                  {adminInfo.photo ? (
                    <img
                      src={adminInfo.photo}
                      alt="Foto profil administrator"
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
                    {adminInfo.fullName || 'operator.magang'}
                  </h3>

                  <p className="mt-1 text-sm text-[#71819B]">
                    @{adminInfo.username || '-'}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {adminInfo.email || '-'}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                      <CheckCircle2 size={13} />
                      {adminInfo.roleLabel || 'Administrator'}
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

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="admin-fullName"
                    className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <UserRound size={15} className="text-blue-500" />
                    Nama Lengkap
                  </label>

                  {isEditing ? (
                    <input
                      id="admin-fullName"
                      type="text"
                      value={adminInfo.fullName}
                      onChange={(e) => handleChange('fullName', e.target.value)}
                      required
                      placeholder="Masukkan nama lengkap"
                      className="w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  ) : (
                    <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                      {adminInfo.fullName || '-'}
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-username"
                    className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <AtSign size={15} className="text-blue-500" />
                    Username
                  </label>

                  {isEditing ? (
                    <input
                      id="admin-username"
                      type="text"
                      value={adminInfo.username}
                      onChange={(e) => handleChange('username', e.target.value)}
                      required
                      placeholder="Masukkan username"
                      className="w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  ) : (
                    <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                      {adminInfo.username || '-'}
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600"
                  >
                    <Mail size={15} className="text-blue-500" />
                    Email
                  </label>

                  {isEditing ? (
                    <input
                      id="admin-email"
                      type="email"
                      value={adminInfo.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      required
                      placeholder="email@undiksha.ac.id"
                      className="w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  ) : (
                    <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                      {adminInfo.email || '-'}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
                    <ShieldCheck size={15} className="text-blue-500" />
                    Role
                  </label>
                  <div className="flex min-h-11 items-center rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800">
                    {adminInfo.roleLabel || 'Administrator'}
                  </div>
                </div>
              </div>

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
