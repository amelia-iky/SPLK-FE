import { useEffect, type ReactNode } from 'react';
import { Trash2 } from 'lucide-react';

interface DeleteConfirmModalProps {
  isOpen: boolean;
  title?: string;
  description?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export default function DeleteConfirmModal({
  isOpen,
  title = 'Konfirmasi Hapus',
  description = 'Apakah Anda yakin ingin menghapus data ini?',
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  isLoading = false,
  onClose,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isLoading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !isLoading) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[420px] rounded-xl border border-[#DCE5F1] bg-white p-5 shadow-2xl">
        <div className="flex items-center gap-2.5 border-b border-[#E8EEF7] pb-3.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF1F1] text-[#E05252]">
            <Trash2 size={17} />
          </div>

          <h3 className="text-[14px] font-bold text-[#172943]">
            {title}
          </h3>
        </div>

        <p className="mt-3.5 text-[12px] leading-relaxed text-[#52627A]">
          {description}
        </p>

        <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[#E8EEF7] pt-4">
          <button
            type="button"
            disabled={isLoading}
            onClick={onClose}
            className="h-9 min-w-[96px] rounded-md border border-[#DCE5F1] bg-white px-4 text-[12px] font-medium text-[#52627A] transition hover:bg-[#F7F9FC] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="inline-flex h-9 min-w-[96px] items-center justify-center gap-1.5 rounded-md bg-[#E05252] px-4 text-[12px] font-semibold text-white transition hover:bg-[#C94040] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? 'Menghapus...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
