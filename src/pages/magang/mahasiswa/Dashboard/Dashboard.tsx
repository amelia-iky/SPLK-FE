import { useEffect } from 'react';
import GroupMembersTable from '../../../../components/program/GroupMembersTable';
import ProgramStepper from '../../../../components/program/ProgramStepper';
import StudentInfoCard from '../../../../components/program/StudentInfoCard';
import SupervisorsCard from '../../../../components/program/SupervisorsCard';
import { dashboardService } from '../../../../services';

export default function Dashboard() {
  useEffect(() => {
    void dashboardService.getStats().catch(() => undefined);
  }, []);

  return (
    <div className='min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7'>
      <div className='w-full space-y-5'>
        {/* Page Title & Subtitle */}
        <div>
          <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943]'>
            Dashboard Magang
          </h1>
          <p className='mt-2 text-[12px] leading-5 text-[#71819B]'>
            Kelola dan pantau seluruh kegiatan magang anda dengan mudah
          </p>
        </div>

        {/* 1. Progress / Tahapan Program Magang */}
        <ProgramStepper />

        {/* 2. Informasi Mahasiswa */}
        <StudentInfoCard />

        {/* 3. Pembimbing, Mentor, dan Penguji */}
        <SupervisorsCard />

        {/* 4. Daftar Kelompok */}
        <GroupMembersTable />
      </div>
    </div>
  );
}
