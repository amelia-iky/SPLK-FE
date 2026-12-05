import ProgramStepper from '../../../../components/program/ProgramStepper';
import StudentInfoCard from '../../../../components/program/StudentInfoCard';
import SupervisorsCardAM from '../../../../components/program/SupervisorsCardAM';
import GroupMembersTable from '../../../../components/program/GroupMembersTable';

export default function DashboardAM() {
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
        <div className="rounded-xl border border-blue-300 bg-white shadow-sm">
          <ProgramStepper />
        </div>

        {/* Informasi mahasiswa */}
        <div className="rounded-xl border border-blue-300 bg-white shadow-sm">
          <StudentInfoCard />
        </div>

        {/* Dosen pembimbing dan guru pamong */}
        <div className="rounded-xl border border-blue-300 bg-white p-4 shadow-sm sm:p-5">
          <SupervisorsCardAM />
        </div>

        {/* Anggota kelompok */}
        <div className="rounded-xl border border-blue-300 bg-white shadow-sm">
          <GroupMembersTable />
        </div>
      </div>
    </div>
  );
}
