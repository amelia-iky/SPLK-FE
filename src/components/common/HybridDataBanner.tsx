import { Info } from 'lucide-react';

interface HybridDataBannerProps {
  visible?: boolean;
  message?: string;
}

export default function HybridDataBanner({
  visible = true,
  message = 'Sebagian/seluruh data di bawah ini turut menampilkan data contoh (dummy) dari Frontend karena Backend belum menyediakan data seeder lengkap untuk tabel ini.',
}: HybridDataBannerProps) {
  if (!visible) return null;

  return (
    <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
      <Info size={16} className="mt-0.5 shrink-0 text-amber-600" />
      <span>{message}</span>
    </div>
  );
}
