import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, Info, Building2, Layers, BookOpen, ShieldAlert } from 'lucide-react';
import { ApiError, akademikService } from '../../../services';

type FakultasItem = {
  id: number;
  kodeFakultas: string;
  namaFakultas: string;
  singkatan: string;
};

type JurusanItem = {
  id: number;
  kodeJurusan: string;
  namaJurusan: string;
  fakultas: string;
};

type ProdiItem = {
  id: number;
  kodeProdi: string;
  namaProdi: string;
  jenjang: string;
  jurusan: string;
  fakultas: string;
};

export default function MasterAkademik() {
  const [fakultasData, setFakultasData] = useState<FakultasItem[]>([]);
  const [jurusanData, setJurusanData] = useState<JurusanItem[]>([]);
  const [prodiData, setProdiData] = useState<ProdiItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'fakultas' | 'jurusan' | 'prodi'>('fakultas');
  const [search, setSearch] = useState('');

  const loadAkademik = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [fakRes, jurRes, prodiRes] = await Promise.all([
        akademikService.listFakultas(),
        akademikService.listJurusan(),
        akademikService.listProgramStudi(),
      ]);

      const fakMap = new Map(fakRes.data.map((f) => [f.id, f.nama]));
      const jurMap = new Map(jurRes.data.map((j) => [j.id, j]));

      setFakultasData(
        fakRes.data.map((f) => ({
          id: f.id,
          kodeFakultas: f.kode || String(f.id).padStart(2, '0'),
          namaFakultas: f.nama,
          singkatan: f.kode || '-',
        })),
      );

      setJurusanData(
        jurRes.data.map((j) => ({
          id: j.id,
          kodeJurusan: j.kode_jurusan || String(j.id).padStart(3, '0'),
          namaJurusan: j.nama,
          fakultas: j.nama_fakultas || fakMap.get(j.id_fakultas) || '-',
        })),
      );

      setProdiData(
        prodiRes.data.map((p) => {
          const jur = jurMap.get(p.id_jurusan);
          return {
            id: p.id,
            kodeProdi: p.kode || String(p.id).padStart(4, '0'),
            namaProdi: p.nama,
            jenjang: '-',
            jurusan: p.nama_jurusan || jur?.nama || '-',
            fakultas: jur ? fakMap.get(jur.id_fakultas) || '-' : '-',
          };
        }),
      );
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal memuat data master akademik dari server.',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAkademik();
  }, [loadAkademik]);

  const filteredFakultas = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return fakultasData;
    return fakultasData.filter(
      (f) =>
        f.kodeFakultas.toLowerCase().includes(q) ||
        f.namaFakultas.toLowerCase().includes(q) ||
        f.singkatan.toLowerCase().includes(q)
    );
  }, [fakultasData, search]);

  const filteredJurusan = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return jurusanData;
    return jurusanData.filter(
      (j) =>
        j.kodeJurusan.toLowerCase().includes(q) ||
        j.namaJurusan.toLowerCase().includes(q) ||
        j.fakultas.toLowerCase().includes(q)
    );
  }, [jurusanData, search]);

  const filteredProdi = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return prodiData;
    return prodiData.filter(
      (p) =>
        p.kodeProdi.toLowerCase().includes(q) ||
        p.namaProdi.toLowerCase().includes(q) ||
        p.jurusan.toLowerCase().includes(q) ||
        p.fakultas.toLowerCase().includes(q)
    );
  }, [prodiData, search]);

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943] tracking-tight text-[#093060]">
            Data Fakultas, Jurusan & Program Studi
          </h1>
          <p className="text-sm text-[#71819B]">
            Data referensi struktur akademik Universitas Pendidikan Ganesha.
          </p>
        </div>

        {/* BADGE READ-ONLY */}
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-600/20">
          <ShieldAlert className="h-4 w-4 text-amber-600" />
          <span>Hanya Baca (Read-Only)</span>
        </div>
      </div>

      {/* BANNER INFORMASI */}
      <div className="flex items-start gap-3 rounded-xl border border-[#B8CCFF] bg-[#EEF4FF] p-4 text-xs text-[#093060]">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#3569F6]" />
        <div>
          <p className="font-semibold text-[#1E40AF]">Pemberitahuan Sistem (Read-Only):</p>
          <p className="mt-0.5 text-slate-600 leading-relaxed">
            Data Fakultas, Jurusan, dan Program Studi disinkronkan secara terpusat dari SIAKAD / PDDIKTI Universitas.
            Sesuai ketentuan, data ini bersifat <strong>Read-Only</strong> dan tidak menyediakan aksi tambah, edit, maupun hapus.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}
      {isLoading && (
        <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
          Memuat data akademik dari server...
        </div>
      )}

      {/* TABS & SEARCH */}
      <div className="flex flex-col gap-4 rounded-[10px] border border-[#B8CCFF] bg-white p-4 shadow-[0_2px_5px_rgba(31,52,80,0.06)] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveTab('fakultas');
              setSearch('');
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'fakultas'
                ? 'bg-[#3569F6] text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>Fakultas ({fakultasData.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('jurusan');
              setSearch('');
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'jurusan'
                ? 'bg-[#3569F6] text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Jurusan ({jurusanData.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('prodi');
              setSearch('');
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'prodi'
                ? 'bg-[#3569F6] text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Program Studi ({prodiData.length})</span>
          </button>
        </div>

        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Cari ${activeTab}...`}
            className="w-full rounded-lg border border-slate-300 py-1.5 pl-9 pr-4 text-xs placeholder:text-slate-400 focus:border-[#3569F6] focus:outline-none focus:ring-1 focus:ring-[#3569F6]"
          />
        </div>
      </div>

      {/* TABEL SESUAI TAB AKTIF */}
      <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
        {activeTab === 'fakultas' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                <tr>
                  <th className="w-12 px-4 py-3 text-center">No</th>
                  <th className="w-32 px-5 py-3">Kode Fakultas</th>
                  <th className="px-5 py-3">Nama Fakultas</th>
                  <th className="w-32 px-5 py-3 text-center">Singkatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFakultas.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                      Tidak ada data fakultas ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredFakultas.map((item, idx) => (
                    <tr key={item.id} className="transition hover:bg-slate-50/75">
                      <td className="px-4 py-3.5 text-center font-medium text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] font-semibold text-slate-700">
                        {item.kodeFakultas}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {item.namaFakultas}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="inline-block rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                          {item.singkatan}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'jurusan' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                <tr>
                  <th className="w-12 px-4 py-3 text-center">No</th>
                  <th className="w-32 px-5 py-3">Kode Jurusan</th>
                  <th className="px-5 py-3">Nama Jurusan</th>
                  <th className="px-5 py-3">Fakultas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredJurusan.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-10 text-center text-slate-400">
                      Tidak ada data jurusan ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredJurusan.map((item, idx) => (
                    <tr key={item.id} className="transition hover:bg-slate-50/75">
                      <td className="px-4 py-3.5 text-center font-medium text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] font-semibold text-slate-700">
                        {item.kodeJurusan}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {item.namaJurusan}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {item.fakultas}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'prodi' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                <tr>
                  <th className="w-12 px-4 py-3 text-center">No</th>
                  <th className="w-28 px-5 py-3">Kode Prodi</th>
                  <th className="px-5 py-3">Program Studi</th>
                  <th className="w-20 px-5 py-3 text-center">Jenjang</th>
                  <th className="px-5 py-3">Jurusan</th>
                  <th className="px-5 py-3">Fakultas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProdi.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-400">
                      Tidak ada data program studi ditemukan.
                    </td>
                  </tr>
                ) : (
                  filteredProdi.map((item, idx) => (
                    <tr key={item.id} className="transition hover:bg-slate-50/75">
                      <td className="px-4 py-3.5 text-center font-medium text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] font-semibold text-slate-700">
                        {item.kodeProdi}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {item.namaProdi}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-700">
                          {item.jenjang}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {item.jurusan}
                      </td>
                      <td className="px-5 py-3.5 text-slate-500 text-[11px]">
                        {item.fakultas}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
