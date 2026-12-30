import { useEffect } from 'react';
import GroupMembersTable from '../../../../components/program/GroupMembersTable';
import ProgramStepper from '../../../../components/program/ProgramStepper';
import StudentInfoCard from '../../../../components/program/StudentInfoCard';
import SupervisorsCardAM from '../../../../components/program/SupervisorsCardAM';
import { dashboardService } from '../../../../services';

export default function DashboardAM() {
  useEffect(() => {
    void dashboardService.getStats().catch(() => undefined);
  }, []);

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full space-y-5">
        {/* Judul halaman */}
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Dashboard Asistensi Mengajar
          </h1>

          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola dan pantau seluruh kegiatan asistensi mengajar Anda dengan
            mudah.
          </p>
        </div>

        {/* Tahapan program */}
        <ProgramStepper />

        {/* Informasi mahasiswa */}
        <StudentInfoCard />

        {/* Dosen pembimbing dan guru pamong */}
        <SupervisorsCardAM />

        {/* Anggota kelompok */}
        <GroupMembersTable />
      </div>
    </div>
  );
}
