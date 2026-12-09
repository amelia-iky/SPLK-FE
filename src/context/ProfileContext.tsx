import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ProfileContext } from './ProfileContextValue';
import type { ProfileData } from './ProfileContextValue';
import {
  authService,
  pendaftaranService,
  tokenStorage,
  userService,
} from '../services';

const emptyProfile: ProfileData = {
  fullName: '',
  nim: '',
  semester: '',
  faculty: '',
  studyProgram: '',
  photo: '',
};

const STORAGE_KEY = 'splk-profile';

function loadCachedProfile(): ProfileData {
  try {
    const authUser = tokenStorage.getUser();
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? (JSON.parse(saved) as Partial<ProfileData>) : {};

    return {
      ...emptyProfile,
      ...parsed,
      fullName: authUser?.username || parsed.fullName || '',
    };
  } catch {
    return emptyProfile;
  }
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfileState] = useState<ProfileData>(loadCachedProfile);
  const lastSyncedUserIdRef = useRef<number | null>(null);
  const isSyncingRef = useRef(false);

  const setProfile = (updated: ProfileData) => {
    setProfileState(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      console.error('Profil gagal disimpan.');
    }
  };

  const syncFromBackend = useCallback(async (force = false) => {
    const token = tokenStorage.getAccessToken();
    const currentUser = tokenStorage.getUser();
    if (!token || !currentUser) {
      lastSyncedUserIdRef.current = null;
      setProfileState(emptyProfile);
      return;
    }

    if (
      !force &&
      (isSyncingRef.current || lastSyncedUserIdRef.current === currentUser.id)
    ) {
      return;
    }

    isSyncingRef.current = true;
    try {
      const me = await authService.getMe();
      lastSyncedUserIdRef.current = me.user_id;
      let nextProfile: ProfileData = {
        ...emptyProfile,
        fullName: me.username || me.email,
      };

      if (me.profiles.id_mahasiswa) {
        if (me.roles.includes('admin')) {
          try {
            const mhsDetail = await userService.admin.getMahasiswa(me.profiles.id_mahasiswa);
            nextProfile = {
              ...nextProfile,
              fullName: mhsDetail.nama || nextProfile.fullName,
              nim: mhsDetail.nim || '',
              semester: mhsDetail.semester_sekarang ? `Semester ${mhsDetail.semester_sekarang}` : '',
              faculty: 'Fakultas Teknik dan Kejuruan',
              studyProgram: mhsDetail.nama_prodi || '',
            };
          } catch {
            // Abaikan jika profil mahasiswa belum tersedia
          }
        }

        try {
          const daftarRes = await pendaftaranService.list({ limit: 1 });
          const first = daftarRes.data[0];
          if (first) {
            const detail = await pendaftaranService.getById(first.id);
            nextProfile = {
              ...nextProfile,
              fullName: detail.mahasiswa.nama || nextProfile.fullName,
              nim: detail.mahasiswa.nim || nextProfile.nim,
              semester: detail.periode.tahun_semester || nextProfile.semester,
              studyProgram: detail.mahasiswa.prodi || nextProfile.studyProgram,
            };
          }
        } catch {
          // Mahasiswa belum memiliki pendaftaran; gunakan data profil mahasiswa
        }
      }

      setProfileState(nextProfile);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextProfile));
      } catch {
        // ignore
      }
    } catch {
      setProfileState(loadCachedProfile());
    } finally {
      isSyncingRef.current = false;
    }
  }, []);

  useEffect(() => {
    void syncFromBackend();

    const handleSync = () => {
      void syncFromBackend();
    };

    window.addEventListener('auth:updated', handleSync);

    return () => {
      window.removeEventListener('auth:updated', handleSync);
    };
  }, [syncFromBackend]);

  return (
    <ProfileContext.Provider value={{ profile, setProfile }}>
      {children}
    </ProfileContext.Provider>
  );
}
