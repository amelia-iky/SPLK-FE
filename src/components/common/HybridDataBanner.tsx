import { Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getDummyFallbackStatus } from '../../services/api';

interface HybridDataBannerProps {
  visible?: boolean;
  beCount?: number;
  dummyCount?: number;
  message?: string;
}

export default function HybridDataBanner({
  visible,
  beCount,
  dummyCount,
  message,
}: HybridDataBannerProps) {
  const hasExplicitCounts = beCount !== undefined && dummyCount !== undefined;
  const useGlobalEvent = visible === undefined && !hasExplicitCounts;

  const [globalDummy, setGlobalDummy] = useState<{
    active: boolean;
    reason?: string;
  }>(() => getDummyFallbackStatus());

  useEffect(() => {
    if (!useGlobalEvent) return;
    const handler = (e: Event) => {
      const detail = (e as CustomEvent<{ active: boolean; reason?: string }>)
        .detail;
      if (detail) setGlobalDummy(detail);
    };
    window.addEventListener('api:dummy-status', handler);
    return () => window.removeEventListener('api:dummy-status', handler);
  }, [useGlobalEvent]);

  const resolvedVisible =
    visible !== undefined
      ? visible
      : hasExplicitCounts
        ? dummyCount > 0
        : globalDummy.active;

  const resolvedMessage =
    message ||
    (hasExplicitCounts
      ? beCount > 0
        ? 'Sebagian data pada tabel ini merupakan data contoh (dummy) dari Frontend karena data dari Backend masih terbatas.'
        : 'Menampilkan data dummy dari FE karena endpoint/data di BE belum tersedia (0 data).'
      : globalDummy.reason) ||
    'Sebagian/seluruh data di bawah ini turut menampilkan data contoh (dummy) dari Frontend karena Backend belum menyediakan data seeder lengkap untuk tabel ini.';

  if (!resolvedVisible) return null;

  return (
    <div
      role="note"
      className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800"
    >
      <Info size={16} className="mt-0.5 shrink-0 text-amber-600" />
      <span>{resolvedMessage}</span>
    </div>
  );
}
