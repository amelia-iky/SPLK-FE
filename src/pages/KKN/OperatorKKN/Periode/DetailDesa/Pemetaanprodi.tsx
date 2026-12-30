import {
  Check,
  Eye,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import DeleteConfirmModal from '../../../../../components/common/DeleteConfirmModal';
import { akademikService } from '../../../../../services/akademik.service';
import { ApiError } from '../../../../../services/api';
import {
  kknService,
  type KuotaProdiKKNItem,
} from '../../../../../services/kkn.service';
import type { ProgramStudi } from '../../../../../types/api';

type PlotingProdi = {
  id: number;
  idProdi: number;
  prodi: string;
  jurusan: string;
  fakultas: string;
  jumlah: number;
};

type PemetaanProdiProps = {
  periodeId: number;
  desaId: string | number;
  namaDesa: string;
};

type ProgramStudiWithFakultas = ProgramStudi & {
  nama_fakultas?: string;
  fakultas?: string;
};

export default function Pemetaanprodi({
  periodeId,
  desaId,
  namaDesa,
}: PemetaanProdiProps) {
  const [plotingProdi, setPlotingProdi] = useState<PlotingProdi[]>([]);
  const [prodiList, setProdiList] = useState<ProgramStudiWithFakultas[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [modalPloting, setModalPloting] = useState(false);
  const [editPlotingId, setEditPlotingId] = useState<number | null>(null);
  const [formPloting, setFormPloting] = useState({ prodiId: '', jumlah: '' });
  const [notice, setNotice] = useState('');
  const [plotingDilihat, setPlotingDilihat] = useState<PlotingProdi | null>(
    null,
  );
  const [pendingDeleteAction, setPendingDeleteAction] = useState<
    (() => void | Promise<void>) | null
  >(null);

  const kuotaTotal = 17;
  const jumlahTerplot = plotingProdi.reduce(
    (total, item) => total + item.jumlah,
    0,
  );
  const kuotaTersedia = Math.max(0, kuotaTotal - jumlahTerplot);

  const fetchAndApplyData = useCallback(
    async (isCancelled?: () => boolean) => {
      const numericDesaId = Number(desaId);
      const numericPeriodeId = Number(periodeId);

      const [kuotaSettled, prodiSettled] = await Promise.allSettled([
        kknService.listKuotaProdi({
          id_periode:
            Number.isFinite(numericPeriodeId) && numericPeriodeId > 0
              ? numericPeriodeId
              : undefined,
          id_tempat_program:
            Number.isFinite(numericDesaId) && numericDesaId > 0
              ? numericDesaId
              : undefined,
        }),
        akademikService.listProgramStudi(),
      ]);

      if (isCancelled?.()) return;

      const prodiData: ProgramStudiWithFakultas[] =
        prodiSettled.status === 'fulfilled' ? prodiSettled.value.data : [];
      const prodiMap = new Map<number, ProgramStudiWithFakultas>(
        prodiData.map((p) => [p.id, p]),
      );
      setProdiList(prodiData);

      if (kuotaSettled.status === 'fulfilled') {
        const kuotaRows = kuotaSettled.value.data;
        setPlotingProdi(
          kuotaRows.map((item: KuotaProdiKKNItem) => {
            const prodiInfo = prodiMap.get(item.id_prodi);
            const fakultasLabel =
              prodiInfo?.nama_fakultas ?? prodiInfo?.fakultas ?? '—';
            return {
              id: item.id,
              idProdi: item.id_prodi,
              prodi:
                item.nama_prodi || prodiInfo?.nama || `Prodi #${item.id_prodi}`,
              jurusan: prodiInfo?.nama_jurusan || '—',
              fakultas: fakultasLabel,
              jumlah: item.kuota,
            };
          }),
        );
      } else {
        const err = kuotaSettled.reason;
        setNotice(
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat data pemetaan prodi.',
        );
      }
    },
    [periodeId, desaId],
  );

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      await fetchAndApplyData();
    } catch (err) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat data pemetaan prodi.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [fetchAndApplyData]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (!cancelled) setIsLoading(true);
        return fetchAndApplyData(() => cancelled);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setNotice(
          err instanceof ApiError
            ? err.message
            : 'Gagal memuat data pemetaan prodi.',
        );
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [fetchAndApplyData]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 2800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const bukaFormPloting = (item?: PlotingProdi) => {
    setEditPlotingId(item?.id ?? null);
    setFormPloting({
      prodiId: item ? String(item.idProdi) : '',
      jumlah: item ? String(item.jumlah) : '',
    });
    setModalPloting(true);
  };

  const simpanPloting = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const idProdi = Number(formPloting.prodiId);
    const kuota = Number(formPloting.jumlah);
    const idTempatProgram = Number(desaId);
    if (!idProdi || !Number.isFinite(kuota) || kuota < 1 || !idTempatProgram) {
      return;
    }

    setIsSaving(true);
    try {
      await kknService.admin.upsertKuotaProdi({
        id_periode: periodeId,
        id_tempat_program: idTempatProgram,
        id_prodi: idProdi,
        kuota,
      });
      await loadData();
      setModalPloting(false);
      setNotice('Ploting prodi berhasil disimpan.');
    } catch (err) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal menyimpan ploting prodi.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const hapusPloting = (item: PlotingProdi) => {
    setPendingDeleteAction(() => () => executeHapusPloting(item));
  };

  const executeHapusPloting = async (item: PlotingProdi) => {
    try {
      await kknService.admin.deleteKuotaProdi(item.id);
      await loadData();
      setNotice(`Ploting ${item.prodi} berhasil dihapus.`);
    } catch (err) {
      setNotice(
        err instanceof ApiError
          ? err.message
          : 'Gagal menghapus ploting prodi.',
      );
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-[#172943]">Pemetaan Prodi</h2>
          <p className="mt-1 text-xs leading-5 text-[#71819B]">
            Daftar program studi dan jumlah mahasiswa yang ditempatkan di Desa{' '}
            {namaDesa}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => bukaFormPloting()}
          className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[#0755D9] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0648B8]"
        >
          <Plus size={15} /> Masukkan Ploting Desa
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#C7D9F5] bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-180 border-collapse text-left">
            <thead>
              <tr className="bg-gradient-to-r from-[#EAF1FF] to-[#F3F7FF] text-[10px] font-bold uppercase tracking-wide text-[#52688C]">
                <th className="px-5 py-4 text-center">No.</th>
                <th className="px-5 py-4">Prodi</th>
                <th className="px-5 py-4">Jurusan / Fakultas</th>
                <th className="px-5 py-4 text-center">Jumlah Mahasiswa</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {plotingProdi.map((item, index) => (
                <tr
                  key={item.id}
                  className="border-t border-[#EAF0F8] text-xs text-[#273750] transition-colors hover:bg-[#F8FAFF]"
                >
                  <td className="px-5 py-4 text-center text-[#64748B]">
                    {index + 1}
                  </td>
                  <td className="px-5 py-4 font-semibold">{item.prodi}</td>
                  <td className="px-5 py-3">
                    <div className="max-w-57.5 leading-5">
                      <p>{item.jurusan}</p>
                      <p className="text-[11px] text-[#71819B]">
                        {item.fakultas}
                      </p>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-center">
                    <span className="inline-flex min-w-[116px] items-center justify-center gap-1.5 rounded-full border border-[#BFD3FF] bg-gradient-to-r from-[#EAF2FF] to-[#DCE9FF] px-3.5 py-1.5 text-[11px] font-bold text-[#1D55C7] shadow-sm">
                      <Users size={13} />
                      {item.jumlah} Mahasiswa
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPlotingDilihat(item)}
                        title="Lihat detail ploting"
                        aria-label="Lihat detail ploting"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#BFD0FF] bg-[#F3F7FF] text-[#2563EB] transition hover:bg-[#EFF5FF]"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => bukaFormPloting(item)}
                        title="Edit ploting"
                        aria-label="Edit ploting"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#BFD0FF] bg-white text-[#2563EB] transition hover:bg-[#EFF5FF]"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() => hapusPloting(item)}
                        title="Hapus ploting"
                        aria-label="Hapus ploting"
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#F5BFC3] bg-white text-[#EF4444] transition hover:bg-[#FFF1F2]"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {isLoading && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-xs text-[#71819B]"
                  >
                    Memuat data pemetaan program studi...
                  </td>
                </tr>
              )}
              {!isLoading && plotingProdi.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-xs text-[#71819B]"
                  >
                    Belum ada pemetaan program studi.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalPloting && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-[#14233B]/45 p-3 sm:p-5">
          <form
            onSubmit={simpanPloting}
            className="w-full max-w-2xl rounded-xl bg-white shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#C7D9F5] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  {editPlotingId === null ? (
                    <Plus size={17} />
                  ) : (
                    <Pencil size={17} />
                  )}
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#172943]">
                    {editPlotingId === null
                      ? 'Masukkan Ploting Desa'
                      : 'Ubah Ploting Desa'}
                  </h2>
                  <p className="mt-1 text-xs text-[#71819B]">
                    Tambahkan pemetaan program studi dan jumlah mahasiswa yang
                    akan ditempatkan di Desa {namaDesa}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalPloting(false)}
                className="rounded p-1 text-[#8A97AA] hover:bg-[#F1F5FA]"
                aria-label="Tutup"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-5 px-5 py-6">
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#40516A]">
                  Program Studi <span className="text-red-500">*</span>
                </span>
                <select
                  required
                  value={formPloting.prodiId}
                  onChange={(event) =>
                    setFormPloting((old) => ({
                      ...old,
                      prodiId: event.target.value,
                    }))
                  }
                  className="h-12 w-full rounded-md border-2 border-[#A9C5F5] bg-white px-4 text-sm text-[#40516A] outline-none transition focus:border-[#3569F6] focus:ring-2 focus:ring-[#3569F6]/15"
                >
                  <option value="">Pilih Program Studi</option>
                  {prodiList.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.nama}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-[#40516A]">
                  Jumlah Mahasiswa <span className="text-red-500">*</span>
                </span>
                <input
                  required
                  min="1"
                  max={
                    kuotaTersedia +
                    (editPlotingId === null
                      ? 0
                      : jumlahLamaForEdit(plotingProdi, editPlotingId))
                  }
                  type="number"
                  value={formPloting.jumlah}
                  onChange={(event) =>
                    setFormPloting((old) => ({
                      ...old,
                      jumlah: event.target.value,
                    }))
                  }
                  placeholder="Masukkan jumlah mahasiswa"
                  className="h-12 w-full rounded-md border-2 border-[#A9C5F5] bg-white px-4 text-sm text-[#273750] outline-none placeholder:text-[#9AAAC0] transition focus:border-[#3569F6] focus:ring-2 focus:ring-[#3569F6]/15"
                />
                <span className="mt-2 block text-xs text-[#71819B]">
                  Masukkan jumlah mahasiswa yang akan ditempatkan pada program
                  studi ini.
                </span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#C7D9F5] bg-[#F4F8FF] px-4 py-4 text-sm">
                <span className="inline-flex items-center gap-2 text-[#273750]">
                  <MapPin size={16} className="shrink-0 text-[#3569F6]" />{' '}
                  {namaDesa}
                </span>
                <span className="text-[#52627A]">
                  Kuota yang tersedia:{' '}
                  <strong className="text-[#245BD6]">
                    {kuotaTersedia +
                      (editPlotingId === null
                        ? 0
                        : jumlahLamaForEdit(plotingProdi, editPlotingId))}{' '}
                    mahasiswa
                  </strong>
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-[#C7D9F5] px-5 py-4">
              <button
                type="button"
                onClick={() => setModalPloting(false)}
                className="shrink-0 whitespace-nowrap rounded-md border border-[#DCE5F1] bg-white px-5 py-3 text-sm font-semibold text-[#52627A] hover:bg-[#F7F9FC]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#2860E8] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1E4FD0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Check size={14} />{' '}
                {isSaving ? 'Menyimpan...' : 'Simpan Ploting'}
              </button>
            </div>
          </form>
        </div>
      )}

      {plotingDilihat && (
        <div className="fixed inset-0 z-[140] flex items-center justify-center bg-[#14233B]/45 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-[#C7D9F5] px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <Eye size={17} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#172943]">
                    Detail Ploting Prodi
                  </h3>
                  <p className="mt-1 text-xs text-[#71819B]">
                    Informasi penempatan program studi di Desa {namaDesa}.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPlotingDilihat(null)}
                aria-label="Tutup detail ploting"
                className="rounded-md p-1.5 text-[#71819B] hover:bg-[#F2F6FC]"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
              <div className="rounded-lg border border-[#8FB3F0] bg-white p-3">
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Program Studi
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#24344D]">
                  {plotingDilihat.prodi}
                </p>
              </div>
              <div className="rounded-lg border border-[#8FB3F0] bg-white p-3">
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Jumlah Mahasiswa
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#24344D]">
                  {plotingDilihat.jumlah} Mahasiswa
                </p>
              </div>
              <div className="rounded-lg border border-[#8FB3F0] bg-white p-3 sm:col-span-2">
                <p className="text-[10px] font-semibold uppercase text-[#71819B]">
                  Jurusan
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#24344D]">
                  {plotingDilihat.jurusan}
                </p>
                <p className="mt-2 text-[10px] font-semibold uppercase text-[#71819B]">
                  Fakultas
                </p>
                <p className="mt-1 text-sm text-[#24344D]">
                  {plotingDilihat.fakultas}
                </p>
              </div>
            </div>
            <div className="flex justify-end border-t border-[#C7D9F5] px-5 py-3">
              <button
                type="button"
                onClick={() => setPlotingDilihat(null)}
                className="rounded-lg border border-[#D5E0EF] px-4 py-2 text-xs font-semibold text-[#52627A] hover:bg-[#F7F9FC]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="fixed right-5 top-5 z-[150] rounded-lg border border-[#C9D9FF] bg-white px-4 py-3 text-xs text-[#273750] shadow-lg"
        >
          {notice}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={pendingDeleteAction !== null}
        title="Konfirmasi Hapus"
        description="Apakah Anda yakin ingin menghapus data ini?"
        confirmLabel="Hapus"
        cancelLabel="Batal"
        onClose={() => setPendingDeleteAction(null)}
        onConfirm={() => {
          const action = pendingDeleteAction;
          setPendingDeleteAction(null);
          if (action) void action();
        }}
      />
    </div>
  );
}

function jumlahLamaForEdit(items: PlotingProdi[], id: number) {
  return items.find((item) => item.id === id)?.jumlah ?? 0;
}
