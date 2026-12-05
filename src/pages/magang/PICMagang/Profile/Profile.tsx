import {
  AtSign,
  Check,
  CheckCircle2,
  Mail,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import type { ChangeEvent, FormEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import { ApiError, authService } from '../../../../services';

interface PICMagangInfo {
  fullName: string;
  username: string;
  email: string;
  role: string;
  photo: string;
}

const STORAGE_KEY = 'pic-magang-profile';

const getInitialData = (): PICMagangInfo => {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY);

    if (saved) {
      const parsed = JSON.parse(saved);

      return {
        fullName: parsed.fullName || '',
        username: parsed.username || '',
        email: parsed.email || '',
        role: parsed.role || 'PIC Magang',
        photo: parsed.photo || '',
      };
    }
  } catch (error) {
    console.error('Gagal membaca profil PIC Magang:', error);
  }

  return {
    fullName:
      sessionStorage.getItem('user-name') ||
      sessionStorage.getItem('username') ||
      'Dr. I Gede Made Karma',
    username: sessionStorage.getItem('username') || 'pic.magang',
    email: sessionStorage.getItem('user-email') || 'pic.magang@undiksha.ac.id',
    role: 'PIC Magang',
    photo: '',
  };
};

export default function ProfilePIC() {
  const [picInfo, setPicInfo] = useState<PICMagangInfo>(getInitialData);
  const [savedProfile, setSavedProfile] = useState<PICMagangInfo>(getInitialData);
  const [isEditing, setIsEditing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fields = [
    {
      key: 'fullName' as const,
      label: 'Nama Lengkap',
      icon: UserRound,
    },
    {
      key: 'username' as const,
      label: 'Username',
      icon: AtSign,
    },
    {
      key: 'email' as const,
      label: 'Email',
      icon: Mail,
    },
    {
      key: 'role' as const,
      label: 'Role',
      icon: ShieldCheck,
    },
  ];

  const handleChange = (field: keyof PICMagangInfo, value: string) => {
    setPicInfo((prev) => ({
      ...prev,
      [field]: value,
    }));

    setError('');
    setMessage('');
  };

  const handleEdit = () => {
    setSavedProfile({ ...picInfo });
    setIsEditing(true);
    setMessage('');
    setError('');
  };

  const handleCancel = () => {
    setPicInfo({ ...savedProfile });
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
        handleChange('photo', reader.result);
      }
    };

    reader.onerror = () => {
      setError('Foto gagal dibaca.');
    };

    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!picInfo.fullName.trim()) {
      setError('Nama lengkap tidak boleh kosong.');
      return;
    }

    if (!picInfo.username.trim()) {
      setError('Username tidak boleh kosong.');
      return;
    }

    if (!picInfo.email.trim()) {
      setError('Email tidak boleh kosong.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(picInfo.email.trim())) {
      setError('Format email tidak valid.');
      return;
    }

    try {
      const updatedProfile = {
        ...picInfo,
        fullName: picInfo.fullName.trim(),
        username: picInfo.username.trim(),
        email: picInfo.email.trim(),
      };

      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProfile));

      sessionStorage.setItem('user-name', updatedProfile.fullName);
      sessionStorage.setItem('username', updatedProfile.username);
      sessionStorage.setItem('user-email', updatedProfile.email);

      setPicInfo(updatedProfile);
      setSavedProfile({ ...updatedProfile });
      setIsEditing(false);
      setError('');
      setMessage('Profil berhasil diperbarui.');
    } catch (err) {
      console.error('Gagal menyimpan profil:', err);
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
      setPicInfo((prev) => {
        const next: PICMagangInfo = {
          ...prev,
          username: me.username || prev.username,
          email: me.email || prev.email,
          fullName: prev.fullName || me.username,
          role: me.roles?.[0] ? prev.role || me.roles[0] : prev.role,
        };
        setSavedProfile(next);
        return next;
      });
      if (notifyOnDone) {
        setMessage('Data profil berhasil disinkronkan dari server.');
      }
    } catch (err) {
      if (notifyOnDone) {
        setError(err instanceof ApiError ? err.message : 'Gagal menyinkronkan profil dari server.');
      }
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void syncFromApi(false);
  }, []);

  const handleSync = () => {
    void syncFromApi(true);
  };

  return (
    <div className='px-4 py-6 sm:px-8 sm:py-8'>
      <div className='w-full'>
        <div className='min-h-screen bg-[#F4F7FC] p-4 sm:p-6 lg:p-8'>
          <div className='w-full space-y-6'>
            {/* Judul Halaman */}
            <header>
              <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943] mt-2'>
                Profil Saya
              </h1>
              <p className='mt-1 text-sm text-[#71819B]'>
                Lihat dan kelola informasi profil PIC Magang.
              </p>
            </header>

            {/* Notifikasi Berhasil */}
            {message && (
              <div
                role='status'
                className='flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700'
              >
                <span className='flex items-center gap-2'>
                  <CheckCircle2 size={18} />
                  {message}
                </span>

                <button
                  type='button'
                  onClick={() => setMessage('')}
                  aria-label='Tutup pemberitahuan'
                >
                  <X size={17} />
                </button>
              </div>
            )}

            <form onSubmit={handleSave}>
              {/* Card Informasi PIC Magang */}
              <section className='overflow-hidden rounded-xl border border-blue-300 bg-white shadow-[0_4px_10px_rgba(15,23,42,0.10)]'>
                {/* Header Card + Sinkronisasi */}
                <div className='flex flex-col gap-3 border-b border-blue-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6'>
                  <div>
                    <h2 className='text-sm font-bold text-[#172943]'>Informasi PIC Magang</h2>
                    <p className='mt-1 text-xs text-[#71819B]'>
                      Data diri dan identitas akun PIC Magang.
                    </p>
                  </div>

                  <button
                    type='button'
                    onClick={handleSync}
                    disabled={isSyncing}
                    className='inline-flex h-9 items-center justify-center gap-2 self-start rounded-md bg-[#3569F6] px-4 text-xs font-medium text-white shadow-sm transition hover:bg-[#2857E4] disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto'
                  >
                    <RefreshCw size={13} className={isSyncing ? 'animate-spin' : ''} />
                    {isSyncing ? 'Menyinkronkan...' : 'Sinkronisasi'}
                  </button>
                </div>

                <div className='p-5 sm:p-6'>
                  {/* Foto dan Identitas PIC Magang */}
                  <div className='flex flex-col gap-5 sm:flex-row sm:items-center'>
                    <div className='h-28 w-28 shrink-0'>
                      {picInfo.photo ? (
                        <img
                          src={picInfo.photo}
                          alt='Foto profil PIC Magang'
                          className='h-28 w-28 rounded-full border-4 border-blue-100 object-cover'
                        />
                      ) : (
                        <div className='flex h-28 w-28 items-center justify-center rounded-full border border-blue-200 bg-blue-50 text-blue-600'>
                          <UserRound size={48} strokeWidth={1.5} />
                        </div>
                      )}
                    </div>

                    <div className='min-w-0 flex-1'>
                      <h3 className='text-xl font-bold text-[#172943]'>
                        {picInfo.fullName || 'Dr. I Gede Made Karma'}
                      </h3>

                      <p className='mt-1 text-sm text-[#71819B]'>
                        @{picInfo.username || 'pic.magang'}
                      </p>

                      <p className='mt-1 text-xs text-slate-400'>{picInfo.email || '-'}</p>

                      {isEditing && (
                        <div className='mt-3'>
                          <input
                            ref={fileInputRef}
                            type='file'
                            accept='image/png,image/jpeg,image/webp'
                            onChange={handlePhotoUpload}
                            className='hidden'
                          />

                          <button
                            type='button'
                            onClick={() => fileInputRef.current?.click()}
                            className='inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50'
                          >
                            <Upload size={15} />
                            Unggah Foto
                          </button>

                          <p className='mt-2 text-[11px] text-slate-400'>
                            JPG, PNG, atau WEBP. Maksimal 5 MB.
                          </p>
                        </div>
                      )}
                    </div>

                    {!isEditing && (
                      <button
                        type='button'
                        onClick={handleEdit}
                        className='inline-flex items-center justify-center gap-2 self-start rounded-lg border border-blue-200 px-4 py-2.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 sm:self-center'
                      >
                        <Pencil size={15} />
                        Edit Profil
                      </button>
                    )}
                  </div>

                  <div className='my-6 border-t border-blue-100' />

                  {/* Detail Informasi PIC Magang */}
                  <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
                    {fields.map((field) => {
                      const Icon = field.icon;
                      const isRole = field.key === 'role';

                      return (
                        <div key={field.key}>
                          <label
                            htmlFor={`pic-${field.key}`}
                            className='mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600'
                          >
                            <Icon size={15} className='text-blue-500' />
                            {field.label}
                          </label>

                          {isEditing && !isRole ? (
                            <input
                              id={`pic-${field.key}`}
                              type={field.key === 'email' ? 'email' : 'text'}
                              value={picInfo[field.key]}
                              onChange={(event) => handleChange(field.key, event.target.value)}
                              required
                              className='w-full rounded-lg border border-blue-200 px-3.5 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                            />
                          ) : (
                            <div className='min-h-11 rounded-lg border border-blue-200 bg-blue-50/30 px-3.5 py-3 text-sm text-slate-800'>
                              {picInfo[field.key] || '-'}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {error && (
                    <p role='alert' className='mt-5 text-sm text-red-600'>
                      {error}
                    </p>
                  )}
                </div>

                {/* Tombol Simpan dan Batal */}
                {isEditing && (
                  <div className='flex flex-wrap items-center justify-between gap-3 border-t border-blue-200 bg-blue-50/40 px-5 py-4 sm:px-6'>
                    <p className='text-xs text-[#71819B]'>Pastikan informasi akun sudah benar.</p>

                    <div className='flex gap-2'>
                      <button
                        type='button'
                        onClick={handleCancel}
                        className='inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-white px-4 py-2.5 text-sm text-slate-700 hover:bg-blue-50'
                      >
                        <X size={15} />
                        Batal
                      </button>

                      <button
                        type='submit'
                        className='inline-flex items-center rounded-lg bg-[#3569F6] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2857E4] justify-center gap-1.5'
                      >
                        <Check size={14} />
                        Simpan Perubahan
                      </button>
                    </div>
                  </div>
                )}
              </section>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
