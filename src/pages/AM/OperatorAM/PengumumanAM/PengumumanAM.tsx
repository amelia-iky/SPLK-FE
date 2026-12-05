import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Plus, Search, Pencil, Trash2, X, Check, ChevronDown, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Undo, Redo, Palette } from 'lucide-react';
import { ApiError, pengumumanService } from '../../../../services';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';

type StatusPengumuman = 'Publikasi' | 'Draft';

type TargetPembaca =
  | 'Administrator'
  | 'Mahasiswa Undiksha'
  | 'Mahasiswa Luar'
  | 'Dosen'
  | 'Guru';

interface Pengumuman {
  id: number;
  judul: string;
  status: StatusPengumuman;
  penulis: string;
  targetPembaca: TargetPembaca[];
  isi: string;
}

interface FormPengumuman {
  judul: string;
  status: StatusPengumuman;
  targetPembaca: TargetPembaca[];
  isi: string;
}

const TARGET_OPTIONS: TargetPembaca[] = [
  'Administrator',
  'Mahasiswa Undiksha',
  'Mahasiswa Luar',
  'Dosen',
  'Guru',
];

const createEmptyForm = (): FormPengumuman => ({
  judul: '',
  status: 'Draft',
  targetPembaca: [],
  isi: '',
});

export default function PengumumanAM() {
  const [data, setData] = useState<Pengumuman[]>([]);
  const [search, setSearch] = useState('');

  const [showModal, setShowModal] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const res = await pengumumanService.admin.list({
        jenis_program: 'asistensi_mengajar',
        limit: 100,
      });
      setData(
        res.data.map((p) => ({
          id: p.id,
          judul: p.judul,
          status: p.is_published ? 'Publikasi' : 'Draft',
          penulis: 'Administrator',
          targetPembaca: ['Mahasiswa Undiksha', 'Dosen', 'Guru'],
          isi: p.isi,
        })),
      );
    } catch {
      setData([]);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showTargetOptions, setShowTargetOptions] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [form, setForm] = useState<FormPengumuman>(createEmptyForm);

  const editorRef = useRef<HTMLDivElement>(null);

  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return data;

    return data.filter((item) => {
      const searchableText = [
        item.judul,
        item.penulis,
        item.status,
        ...item.targetPembaca,
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [data, search]);

  // Sinkronisasi isi editor saat modal dibuka.
  useEffect(() => {
    if (showModal && editorRef.current) {
      editorRef.current.innerHTML = form.isi;
    }
  }, [showModal, editingId]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setShowTargetOptions(false);
    setShowModal(true);
  };

  const openEditModal = (item: Pengumuman) => {
    setEditingId(item.id);

    setForm({
      judul: item.judul,
      status: item.status,
      targetPembaca: [...item.targetPembaca],
      isi: item.isi,
    });

    setShowTargetOptions(false);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setShowTargetOptions(false);
    setEditingId(null);
  };

  const toggleTarget = (target: TargetPembaca) => {
    setForm((previous) => {
      const isSelected = previous.targetPembaca.includes(target);

      return {
        ...previous,
        targetPembaca: isSelected
          ? previous.targetPembaca.filter((item) => item !== target)
          : [...previous.targetPembaca, target],
      };
    });
  };

  const handleEditorInput = () => {
    const editor = editorRef.current;

    if (!editor) return;

    setForm((previous) => ({
      ...previous,
      isi: editor.innerHTML,
    }));
  };

  const executeEditorCommand = (command: string, value?: string) => {
    const editor = editorRef.current;

    if (!editor) return;

    editor.focus();
    document.execCommand(command, false, value);
    handleEditorInput();
  };

  const savePengumuman = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const isi = editorRef.current?.innerHTML ?? form.isi;
    const plainText =
      editorRef.current?.innerText.trim() ?? isi.replace(/<[^>]*>/g, '').trim();

    if (!form.judul.trim()) {
      alert('Judul pengumuman harus diisi.');
      return;
    }

    if (form.targetPembaca.length === 0) {
      alert('Pilih minimal satu target pembaca.');
      return;
    }

    if (!plainText) {
      alert('Isi pengumuman tidak boleh kosong.');
      return;
    }

    try {
      if (editingId !== null) {
        await pengumumanService.admin.update(editingId, {
          judul: form.judul.trim(),
          isi,
          is_published: form.status === 'Publikasi',
        });
      } else {
        await pengumumanService.admin.create({
          judul: form.judul.trim(),
          isi,
          jenis_program: 'asistensi_mengajar',
          is_published: form.status === 'Publikasi',
        });
      }
      await loadData();
      closeModal();
    } catch (err) {
      alert(
        err instanceof ApiError ? err.message : 'Gagal menyimpan pengumuman.',
      );
    }
  };

  const openDeleteModal = (id: number) => {
    setDeletingId(id);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setDeletingId(null);
    setShowDeleteModal(false);
  };

  const confirmDelete = async () => {
    if (deletingId === null) return;

    try {
      await pengumumanService.admin.delete(deletingId);
      await loadData();
      closeDeleteModal();
    } catch (err) {
      alert(
        err instanceof ApiError ? err.message : 'Gagal menghapus pengumuman.',
      );
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
              Pengumuman Asistensi Mengajar
            </h1>
          </div>

          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola informasi dan pengumuman untuk peserta Asistensi Mengajar.
          </p>
        </div>

        {/* CARD PENCARIAN DAN TAMBAH */}
        <div className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          {/* HEADER CARD */}
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Pencarian Pengumuman
            </h2>

            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan kelola informasi pengumuman Asistensi Mengajar.
            </p>
          </div>

          {/* SEARCH DAN BUTTON */}
          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:px-5">
            <div className="flex h-9 w-full max-w-[520px] min-w-0 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />

              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                }}
                placeholder="Cari pengumuman..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="items-center justify-center bg-[#3569F6] text-white transition hover:bg-[#2857E4] sm:ml-auto inline-flex h-9 min-w-[140px] gap-1.5 whitespace-nowrap rounded-md px-4 text-[11px] font-semibold"
            >
              <Plus size={15} />
              Tambah Pengumuman
            </button>
          </div>
        </div>

        {/* CARD TABEL */}
        <div className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#DCE7F8] bg-[#EEF4FF] text-[9px] font-bold uppercase tracking-wide text-[#52627A]">
                  <th className="w-14 px-4 py-3 text-center">No</th>
                  <th className="px-4 py-3">Judul</th>
                  <th className="w-28 px-4 py-3">Status</th>
                  <th className="w-36 px-4 py-3">Penulis</th>
                  <th className="w-64 px-4 py-3">Target Pembaca</th>
                  <th className="w-24 px-4 py-3 text-center">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-t border-[#DCE7F8] text-[10px] text-[#465670] transition hover:bg-[#FAFBFF]"
                    >
                      <td className="px-4 py-3.5 text-center">{index + 1}</td>

                      <td className="px-4 py-3.5">
                        <p className="max-w-[300px] font-semibold text-[#273750]">
                          {item.judul}
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[9px] font-semibold ${
                            item.status === 'Publikasi'
                              ? 'bg-green-50 text-green-600'
                              : 'bg-amber-50 text-amber-600'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">{item.penulis}</td>

                      {/* TARGET PEMBACA VERTIKAL */}
                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-col items-start gap-1.5">
                          {item.targetPembaca.map((target) => (
                            <span
                              key={target}
                              className="rounded-md bg-[#E7F0FC] px-2 py-1 text-[9px] text-[#3569F6]"
                            >
                              {target}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            type="button"
                            title="Edit"
                            onClick={() => openEditModal(item)}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            title="Hapus"
                            onClick={() => openDeleteModal(item.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-md border border-[#FFB8B8] bg-white text-[#FF3333] transition hover:bg-red-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-12 text-center text-[11px] text-[#71819B]"
                    >
                      Tidak ada pengumuman yang ditemukan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* MODAL TAMBAH DAN EDIT */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
            {/* HEADER MODAL */}
            <div className="flex items-center justify-between border-b border-[#DCE7F8] px-5 py-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    {editingId !== null ? <Pencil size={17} /> : <Plus size={17} />}
                  </div>
                <h2 className="text-[15px] font-bold text-[#172943]">
                  {editingId !== null ? 'Edit Pengumuman' : 'Tambah Pengumuman'}
                </h2>
                </div>

                <p className="mt-1 text-[11px] text-[#71819B]">
                  Lengkapi informasi pengumuman Asistensi Mengajar.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            {/* FORM MODAL */}
            <form
              onSubmit={savePengumuman}
              className="overflow-y-auto px-5 py-5"
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* JUDUL */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-semibold text-[#34445E]">
                    Judul Pengumuman <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    required
                    value={form.judul}
                    onChange={(event) =>
                      setForm((previous) => ({
                        ...previous,
                        judul: event.target.value,
                      }))
                    }
                    placeholder="Masukkan judul pengumuman"
                    className="h-9 w-full rounded-md border border-[#B8CCFF] px-3 text-[11px] text-[#34445E] outline-none focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* STATUS */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-semibold text-[#34445E]">
                    Status <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <select
                      value={form.status}
                      onChange={(event) =>
                        setForm((previous) => ({
                          ...previous,
                          status: event.target.value as StatusPengumuman,
                        }))
                      }
                      className="h-9 w-full appearance-none rounded-md border border-[#B8CCFF] bg-white px-3 pr-9 text-[11px] text-[#34445E] outline-none focus:border-[#3569F6] focus:ring-2 focus:ring-blue-100"
                    >
                      <option value="Draft">Draft</option>
                      <option value="Publikasi">Publikasi</option>
                    </select>

                    <ChevronDown
                      size={14}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8EA3C0]"
                    />
                  </div>
                </div>

                {/* TARGET PEMBACA */}
                <div className="relative sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-semibold text-[#34445E]">
                    Target Pembaca <span className="text-red-500">*</span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setShowTargetOptions((previous) => !previous)
                    }
                    className="flex min-h-9 w-full items-center justify-between rounded-md border border-[#B8CCFF] px-3 py-2 text-left text-[11px] outline-none transition hover:border-[#3569F6]"
                  >
                    <span
                      className={
                        form.targetPembaca.length > 0
                          ? 'text-[#34445E]'
                          : 'text-[#91A4BF]'
                      }
                    >
                      {form.targetPembaca.length > 0
                        ? `${form.targetPembaca.length} target dipilih`
                        : 'Pilih target pembaca'}
                    </span>

                    <ChevronDown
                      size={14}
                      className="shrink-0 text-[#8EA3C0]"
                    />
                  </button>

                  {showTargetOptions && (
                    <div className="absolute left-0 right-0 top-full z-20 mt-1 rounded-md border border-[#B8CCFF] bg-white p-2 shadow-lg">
                      {TARGET_OPTIONS.map((target) => (
                        <label
                          key={target}
                          className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-[11px] text-[#34445E] hover:bg-[#EEF4FF]"
                        >
                          <input
                            type="checkbox"
                            checked={form.targetPembaca.includes(target)}
                            onChange={() => toggleTarget(target)}
                            className="h-3.5 w-3.5 accent-[#3569F6]"
                          />

                          {target}
                        </label>
                      ))}
                    </div>
                  )}

                  {form.targetPembaca.length > 0 && (
                    <div className="mt-2 flex flex-col items-start gap-1.5">
                      {form.targetPembaca.map((target) => (
                        <span
                          key={target}
                          className="rounded-md bg-[#E7F0FC] px-2 py-1 text-[9px] font-medium text-[#3569F6]"
                        >
                          {target}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* ISI PENGUMUMAN */}
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-semibold text-[#34445E]">
                    Isi Pengumuman <span className="text-red-500">*</span>
                  </label>

                  <div className="overflow-hidden rounded-md border border-[#B8CCFF]">
                    {/* TOOLBAR EDITOR */}
                    <div className="flex flex-wrap items-center gap-1 border-b border-[#DCE7F8] bg-[#EEF4FF] p-2">
                      <button
                        type="button"
                        title="Bold"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => executeEditorCommand('bold')}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#52627A] transition hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <Bold size={14} />
                      </button>

                      <button
                        type="button"
                        title="Italic"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => executeEditorCommand('italic')}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#52627A] transition hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <Italic size={14} />
                      </button>

                      <button
                        type="button"
                        title="Underline"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => executeEditorCommand('underline')}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#52627A] transition hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <Underline size={14} />
                      </button>

                      <div className="mx-1 h-5 border-l border-[#DCE7F8]" />

                      <select
                        title="Jenis font"
                        defaultValue="Arial"
                        onChange={(event) =>
                          executeEditorCommand('fontName', event.target.value)
                        }
                        className="h-7 max-w-[115px] rounded-md border border-[#DCE7F8] bg-white px-2 text-[10px] text-[#52627A] outline-none"
                      >
                        <option value="Arial">Arial</option>
                        <option value="Times New Roman">Times New Roman</option>
                        <option value="Georgia">Georgia</option>
                        <option value="Verdana">Verdana</option>
                        <option value="Tahoma">Tahoma</option>
                      </select>

                      <select
                        title="Ukuran font"
                        defaultValue="3"
                        onChange={(event) =>
                          executeEditorCommand('fontSize', event.target.value)
                        }
                        className="h-7 w-[65px] rounded-md border border-[#DCE7F8] bg-white px-2 text-[10px] text-[#52627A] outline-none"
                      >
                        <option value="1">10 px</option>
                        <option value="2">13 px</option>
                        <option value="3">16 px</option>
                        <option value="4">18 px</option>
                        <option value="5">24 px</option>
                        <option value="6">32 px</option>
                        <option value="7">48 px</option>
                      </select>

                      <div className="mx-1 h-5 border-l border-[#DCE7F8]" />

                      <button
                        type="button"
                        title="Rata kiri"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => executeEditorCommand('justifyLeft')}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#52627A] transition hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <AlignLeft size={14} />
                      </button>

                      <button
                        type="button"
                        title="Rata tengah"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => executeEditorCommand('justifyCenter')}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#52627A] transition hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <AlignCenter size={14} />
                      </button>

                      <button
                        type="button"
                        title="Rata kanan"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => executeEditorCommand('justifyRight')}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#52627A] transition hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <AlignRight size={14} />
                      </button>

                      <div className="mx-1 h-5 border-l border-[#DCE7F8]" />

                      <button
                        type="button"
                        title="Bullet list"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() =>
                          executeEditorCommand('insertUnorderedList')
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#52627A] transition hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <List size={14} />
                      </button>

                      <button
                        type="button"
                        title="Numbering"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() =>
                          executeEditorCommand('insertOrderedList')
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#52627A] transition hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <ListOrdered size={14} />
                      </button>

                      <div className="mx-1 h-5 border-l border-[#DCE7F8]" />

                      <label
                        title="Warna teks"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#52627A] hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <Palette size={14} />

                        <input
                          type="color"
                          className="sr-only"
                          onChange={(event) =>
                            executeEditorCommand(
                              'foreColor',
                              event.target.value,
                            )
                          }
                        />
                      </label>

                      <button
                        type="button"
                        title="Undo"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => executeEditorCommand('undo')}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#52627A] transition hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <Undo size={14} />
                      </button>

                      <button
                        type="button"
                        title="Redo"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => executeEditorCommand('redo')}
                        className="flex h-7 w-7 items-center justify-center rounded-md text-[#52627A] transition hover:bg-blue-100 hover:text-[#3569F6]"
                      >
                        <Redo size={14} />
                      </button>
                    </div>

                    {/* AREA MENGETIK */}
                    <div
                      ref={editorRef}
                      contentEditable
                      suppressContentEditableWarning
                      onInput={handleEditorInput}
                      onBlur={handleEditorInput}
                      className="min-h-[230px] max-h-[400px] overflow-y-auto px-4 py-3 text-[12px] leading-6 text-[#34445E] outline-none [&_ol]:ml-5 [&_ol]:list-decimal [&_ul]:ml-5 [&_ul]:list-disc"
                      data-placeholder="Tulis isi pengumuman di sini..."
                    />
                  </div>

                  <p className="mt-1.5 text-[10px] text-[#71819B]">
                    Gunakan toolbar untuk mengatur format tulisan pengumuman.
                  </p>
                </div>
              </div>

              {/* FOOTER MODAL */}
              <div className="mt-6 flex justify-end gap-2 border-t border-[#DCE7F8] pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="h-9 rounded-md border border-[#B8CCFF] px-4 text-[11px] font-semibold text-[#52627A] transition hover:bg-[#EEF4FF]"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="flex h-9 items-center rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4] justify-center gap-1.5"
                >
                  <Check size={14} />

                  {editingId !== null
                    ? 'Simpan Perubahan'
                    : 'Simpan Pengumuman'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      <DeleteConfirmModal
        isOpen={showDeleteModal}
        title="Konfirmasi Hapus"
        description="Apakah Anda yakin ingin menghapus data ini?"
        confirmLabel="Hapus"
        onClose={closeDeleteModal}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
