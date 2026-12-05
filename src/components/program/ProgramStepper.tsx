import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Check, User, CircleCheck } from 'lucide-react';
import { pendaftaranService } from '../../services';
import type { JenisProgram } from '../../types/api';

interface Step {
  id: number;
  label: string;
  status: 'completed' | 'active' | 'pending';
}

export default function ProgramStepper() {
  const location = useLocation();
  const jenisProgram: JenisProgram = location.pathname.startsWith('/kkn')
    ? 'kkn'
    : location.pathname.startsWith('/am')
      ? 'asistensi_mengajar'
      : 'magang';

  const [activeStage, setActiveStage] = useState<number>(1);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await pendaftaranService.list({
          jenis_program: jenisProgram,
          limit: 5,
        });
        const first = res.data[0];
        if (!first || !active) return;
        const det = await pendaftaranService.getById(first.id);
        if (!active) return;
        const st = det.status.toLowerCase();
        if (st.includes('selesai')) setActiveStage(5);
        else if (det.tempat_program) setActiveStage(4);
        else if (st.includes('terima') || st.includes('setuju') || st.includes('valid'))
          setActiveStage(3);
        else setActiveStage(2);
      } catch {
        // Biarkan default stage 1 jika belum terdaftar atau gagal memuat
      }
    })();
    return () => {
      active = false;
    };
  }, [jenisProgram]);

  const labels = ['Registrasi', 'Validasi', 'Penempatan', 'Pelaksanaan', 'Selesai'];
  const steps: Step[] = labels.map((label, idx) => {
    const id = idx + 1;
    return {
      id,
      label,
      status: id < activeStage ? 'completed' : id === activeStage ? 'active' : 'pending',
    };
  });

  const progressWidth =
    activeStage <= 1 ? '0%' : `${Math.min(100, ((activeStage - 1) / 4) * 100)}%`;

  return (
    <div className="w-full rounded-xl border border-blue-300 bg-white p-6 shadow-sm">
      <div className="relative flex items-center justify-between">
        {/* Background track line */}
        <div className="absolute left-6 right-6 top-4 -translate-y-1/2">
          <div className="h-[2px] w-full bg-slate-200" />
        </div>

        {/* Dynamic colored progress track lines */}
        <div className="absolute left-6 right-6 top-4 -translate-y-1/2">
          <div className="h-[2px] bg-[#10B981]" style={{ width: progressWidth }} />
        </div>

        {/* Step Items */}
        {steps.map((step) => {
          const isCompleted = step.status === 'completed';
          const isActive = step.status === 'active';
          const isPending = step.status === 'pending';

          return (
            <div
              key={step.id}
              className="relative z-10 flex flex-col items-center"
            >
              {/* Circle Icon Indicator */}
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${
                  isCompleted
                    ? 'bg-[#10B981] text-white shadow-sm'
                    : isActive
                      ? 'bg-[#2563EB] text-white ring-4 ring-blue-100 shadow-sm'
                      : 'border-2 border-slate-300 bg-white text-slate-300'
                }`}
              >
                {isCompleted && <Check className="h-4 w-4 stroke-[3]" />}
                {isActive && <User className="h-4 w-4" />}
                {isPending && (
                  <CircleCheck className="h-4 w-4 text-slate-300" />
                )}
              </div>

              {/* Step Label */}
              <span
                className={`mt-2 text-center text-xs font-medium tracking-tight ${
                  isCompleted
                    ? 'text-slate-700'
                    : isActive
                      ? 'font-bold text-slate-900'
                      : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
