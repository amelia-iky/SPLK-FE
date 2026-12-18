import { useEffect, type ReactElement } from 'react';
import SuratTugasDosen from '../Periode/SuratTugas';
import { setDummyFallbackStatus } from '../../../../services/api';

export default function SPDKKN(): ReactElement {
  useEffect(() => {
    return () => {
      setDummyFallbackStatus(false);
    };
  }, []);

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Surat Perjalanan Dinas (SPD)
          </h1>

          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola data dosen dan surat perjalanan dinas dalam periode KKN.
          </p>
        </div>

        <SuratTugasDosen />
      </div>
    </div>
  );
}
