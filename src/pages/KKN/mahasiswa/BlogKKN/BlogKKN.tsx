import {
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImagePlus,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import HybridDataBanner from '../../../../components/common/HybridDataBanner';
import DeleteConfirmModal from '../../../../components/common/DeleteConfirmModal';
import { kknService } from '../../../../services';

interface BlogPost {
  id: number;
  title: string;
  location: string;
  date: string;
  time: string;
  author: string;
  content: string;
  image: string;
  imageName: string;
}

interface BlogForm {
  title: string;
  content: string;
  image: string;
  imageName: string;
}

const INITIAL_POSTS: BlogPost[] = [
  {
    id: 1,
    title: 'Digitalisasi UMKM Desa Bakas melalui Teknologi Digital',
    location: 'Desa Bakas',
    date: '10 Okt 2026',
    time: '09.30',
    author: 'Amelia Rizky Yuniar',
    content:
      'Kegiatan digitalisasi UMKM dilaksanakan untuk membantu pelaku usaha memperkenalkan produk mereka melalui media digital. Mahasiswa KKN memberikan pendampingan mengenai pemanfaatan teknologi untuk pemasaran produk.',
    image: '',
    imageName: '',
  },
  {
    id: 2,
    title: 'Kegiatan Sosialisasi kepada Masyarakat Desa',
    location: 'Desa Bakas',
    date: '08 Okt 2026',
    time: '10.00',
    author: 'Amelia Rizky Yuniar',
    content:
      'Mahasiswa melaksanakan kegiatan sosialisasi bersama masyarakat untuk meningkatkan pemahaman mengenai program kerja KKN.',
    image: '',
    imageName: '',
  },
  {
    id: 3,
    title: 'Gotong Royong Membersihkan Lingkungan Desa',
    location: 'Desa Bakas',
    date: '05 Okt 2026',
    time: '07.30',
    author: 'Amelia Rizky Yuniar',
    content:
      'Kegiatan gotong royong dilakukan bersama warga untuk menjaga kebersihan dan kenyamanan lingkungan desa.',
    image: '',
    imageName: '',
  },
  {
    id: 4,
    title: 'Pendampingan Belajar untuk Anak-Anak',
    location: 'Desa Bakas',
    date: '02 Okt 2026',
    time: '15.00',
    author: 'Amelia Rizky Yuniar',
    content:
      'Mahasiswa KKN melaksanakan pendampingan belajar untuk membantu anak-anak memahami materi pembelajaran.',
    image: '',
    imageName: '',
  },
  {
    id: 5,
    title: 'Koordinasi Program Kerja Bersama Perangkat Desa',
    location: 'Desa Bakas',
    date: '29 Sep 2026',
    time: '13.00',
    author: 'Amelia Rizky Yuniar',
    content:
      'Koordinasi dilakukan bersama perangkat desa untuk membahas pelaksanaan dan evaluasi program kerja mahasiswa KKN.',
    image: '',
    imageName: '',
  },
  {
    id: 6,
    title: 'Pengenalan Program KKN kepada Warga',
    location: 'Desa Bakas',
    date: '25 Sep 2026',
    time: '09.00',
    author: 'Amelia Rizky Yuniar',
    content:
      'Mahasiswa memperkenalkan program kerja KKN kepada warga sekaligus berdiskusi mengenai kebutuhan masyarakat.',
    image: '',
    imageName: '',
  },
  {
    id: 7,
    title: 'Persiapan Kegiatan Pengabdian Masyarakat',
    location: 'Desa Bakas',
    date: '20 Sep 2026',
    time: '08.00',
    author: 'Amelia Rizky Yuniar',
    content:
      'Persiapan kegiatan meliputi koordinasi tim, pembagian tugas, dan penyiapan kebutuhan untuk pelaksanaan program kerja.',
    image: '',
    imageName: '',
  },
];

const EMPTY_FORM: BlogForm = {
  title: '',
  content: '',
  image: '',
  imageName: '',
};

const ITEMS_PER_PAGE = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function BlogKKN() {
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_POSTS);

  useEffect(() => {
    let active = true;
    kknService
      .listBlog()
      .then((res) => {
        if (!active || res.data.length === 0) return;
        setPosts(
          res.data.map((b) => ({
            id: b.id,
            title: b.judul,
            location: b.lokasi || b.nama_desa || 'Desa KKN',
            date: b.created_at ? b.created_at.slice(0, 10) : '-',
            time: '08.00',
            author: b.penulis || 'Mahasiswa KKN',
            content: b.isi,
            image: b.foto_url || '',
            imageName: b.foto_nama || '',
          })),
        );
      })
      .catch(() => {
        // Pertahankan data contoh jika gagal memuat
      });
    return () => {
      active = false;
    };
  }, []);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [detailPost, setDetailPost] = useState<BlogPost | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [formData, setFormData] = useState<BlogForm>(EMPTY_FORM);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredPosts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return posts;

    return posts.filter((post) =>
      [post.title, post.location, post.content, post.author, post.date].some(
        (value) => value.toLowerCase().includes(keyword),
      ),
    );
  }, [posts, search]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / ITEMS_PER_PAGE),
  );

  const safePage = Math.min(currentPage, totalPages);

  const displayedPosts = filteredPosts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );

  const openAddModal = () => {
    setEditingId(null);
    setFormData({ ...EMPTY_FORM });
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (post: BlogPost) => {
    setEditingId(post.id);

    setFormData({
      title: post.title,
      content: post.content,
      image: post.image,
      imageName: post.imageName,
    });

    setError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    setFormData({ ...EMPTY_FORM });
    setError('');
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError('Ukuran foto maksimal 5 MB.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setFormData((previous) => ({
        ...previous,
        image: String(reader.result),
        imageName: file.name,
      }));

      setError('');
    };

    reader.onerror = () => {
      setError('Foto gagal dibaca. Silakan pilih ulang.');
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!formData.title.trim()) {
      setError('Judul postingan wajib diisi.');
      return;
    }

    if (!formData.content.trim()) {
      setError('Isi postingan wajib diisi.');
      return;
    }

    if (!formData.image) {
      setError('Foto kegiatan wajib dipilih.');
      return;
    }

    if (editingId !== null) {
      const targetId = editingId;

      setPosts((previous) =>
        previous.map((post) =>
          post.id === targetId
            ? {
                ...post,
                title: formData.title.trim(),
                content: formData.content.trim(),
                image: formData.image,
                imageName: formData.imageName,
              }
            : post,
        ),
      );

      setNotice('Blog berhasil diperbarui.');
    } else {
      const now = new Date();

      const newPost: BlogPost = {
        id: Date.now(),
        title: formData.title.trim(),
        content: formData.content.trim(),
        location: 'Desa Bakas',
        date: now.toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          timeZone: 'Asia/Makassar',
        }),
        time: now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Makassar',
        }),
        author: 'Amelia Rizky Yuniar',
        image: formData.image,
        imageName: formData.imageName,
      };

      setPosts((previous) => [newPost, ...previous]);
      setCurrentPage(1);
      setNotice('Blog berhasil diposting.');
    }

    closeModal();
  };

  const handleDelete = () => {
    if (deleteId === null) return;

    setPosts((previous) => previous.filter((post) => post.id !== deleteId));

    setDeleteId(null);
    setNotice('Blog berhasil dihapus.');
  };

  const formatDate = (date: string, time: string) => `${date}, ${time}`;

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full">
        {/* JUDUL HALAMAN */}
        <div className="mb-5">
          <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
            Blog KKN
          </h1>
          <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
            Kelola dan dokumentasikan kegiatan selama KKN.
          </p>
        </div>

        <HybridDataBanner />

        {/* NOTIFIKASI TOAST */}
        {notice && (
          <div
            role="status"
            className="fixed right-5 top-5 z-80 flex w-81.5 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4 py-3.5 shadow-lg"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check size={19} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-[#24334D]">
                Berhasil
              </p>
              <p className="mt-1 text-[11px] text-[#71819B]">{notice}</p>
            </div>

            <button
              type="button"
              onClick={() => setNotice('')}
              aria-label="Tutup notifikasi"
              className="text-[#8291A8] hover:text-[#172943]"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* BANNER INFORMASI LOKASI */}
        <div className="mb-5 flex flex-col gap-3 rounded-[10px] border border-[#B8CCFF] bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
              <MapPin size={20} />
            </div>

            <div>
              <h2 className="text-[13px] font-bold text-[#172943]">
                DESA BAKAS
              </h2>
              <p className="mt-0.5 text-[11px] text-[#71819B]">
                Kecamatan Banjarangkan, Kabupaten Klungkung, Provinsi Bali
              </p>
            </div>
          </div>

          <span className="inline-flex w-fit rounded-full bg-[#EEF4FF] px-2.5 py-1 text-[9px] font-semibold text-[#3569F6]">
            Lokasi KKN · Kelompok KKN
          </span>
        </div>

        {/* CARD PERTAMA: PENCARIAN & TAMBAH BLOG */}
        <section className="mb-5 rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Kelola Blog KKN
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari postingan berdasarkan judul, lokasi, isi, atau penulis, atau
              tambahkan postingan blog baru.
            </p>
          </div>

          <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            {/* SEARCH */}
            <div className="flex h-9 w-full max-w-130 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari judul postingan, lokasi, isi, atau penulis..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCurrentPage(1);
                  }}
                  aria-label="Hapus pencarian"
                  className="shrink-0 text-[#8EA3C0] hover:text-[#3569F6]"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex h-9 min-w-35 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
            >
              <Plus size={14} />
              Tambah Blog
            </button>
          </div>
        </section>

        {/* CARD KEDUA: RIWAYAT BLOG */}
        <section className="overflow-visible rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-1 border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Riwayat Blog
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              Daftar postingan kegiatan KKN yang telah dibuat.
            </p>
          </div>

          <div className="overflow-x-auto hide-scrollbar">
            <table className="w-full min-w-[800px] border-collapse text-left">
              <thead>
                <tr className="border-y border-[#DCE7F8] bg-[#EEF4FF]">
                  <th className="w-[6%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    NO
                  </th>
                  <th className="w-[30%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    JUDUL
                  </th>
                  <th className="w-[18%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    LOKASI KKN
                  </th>
                  <th className="w-[18%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    DISIMPAN PADA
                  </th>
                  <th className="w-[16%] px-3 py-3 text-[9px] font-bold text-[#52627A]">
                    DISIMPAN OLEH
                  </th>
                  <th className="w-[12%] px-3 py-3 text-center text-[9px] font-bold text-[#52627A]">
                    AKSI
                  </th>
                </tr>
              </thead>

              <tbody>
                {displayedPosts.map((post, index) => (
                  <tr
                    key={post.id}
                    className="border-b border-[#EDF1F7] last:border-0 hover:bg-[#FCFDFF]"
                  >
                    <td className="px-3 py-3.5 text-center text-[10px] text-[#465670]">
                      {(safePage - 1) * ITEMS_PER_PAGE + index + 1}
                    </td>

                    <td className="max-w-[320px] px-3 py-3.5">
                      <div className="flex items-start gap-2.5">
                        {post.image ? (
                          <img
                            src={post.image}
                            alt={post.title}
                            className="h-10 w-10 shrink-0 rounded-lg border border-[#DCE7F8] object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                            <BookOpen size={17} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="line-clamp-1 text-[11px] font-semibold text-[#172943]">
                            {post.title}
                          </p>
                          <p className="mt-0.5 line-clamp-1 text-[10px] text-[#71819B]">
                            {post.content}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3.5 text-[10px] text-[#465670]">
                      {post.location}
                    </td>

                    <td className="whitespace-nowrap px-3 py-3.5 text-[10px] text-[#465670]">
                      <div className="flex items-center gap-1.5">
                        <CalendarDays size={13} className="text-[#8EA3C0]" />
                        {formatDate(post.date, post.time)}
                      </div>
                    </td>

                    <td className="px-3 py-3.5 text-[10px] font-semibold text-[#273750]">
                      {post.author}
                    </td>

                    <td className="px-3 py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDetailPost(post)}
                          title="Lihat Blog"
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-[#B8CCFF] bg-white px-2 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                        >
                          <Eye size={12} />
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(post)}
                          title="Edit Blog"
                          aria-label={`Edit ${post.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]"
                        >
                          <Pencil size={12} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeleteId(post.id)}
                          title="Hapus Blog"
                          aria-label={`Hapus ${post.title}`}
                          className="flex h-8 w-8 items-center justify-center rounded-md border border-red-200 bg-white text-red-500 transition hover:bg-red-50"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {displayedPosts.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <div className="mx-auto flex max-w-75 flex-col items-center">
                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3569F6]">
                          <BookOpen size={22} />
                        </div>
                        <p className="text-[11px] font-semibold text-[#52627A]">
                          Blog tidak ditemukan
                        </p>
                        <p className="mt-1 text-[10px] text-[#91A0B5]">
                          Coba gunakan kata kunci pencarian lainnya.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-col gap-3 border-t border-[#E8EEF7] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredPosts.length === 0
                  ? 0
                  : (safePage - 1) * ITEMS_PER_PAGE + 1}
                –{Math.min(safePage * ITEMS_PER_PAGE, filteredPosts.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredPosts.length}
              </span>{' '}
              postingan
            </p>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
                aria-label="Halaman sebelumnya"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => (
                <button
                  key={index + 1}
                  type="button"
                  onClick={() => setCurrentPage(index + 1)}
                  className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold ${
                    safePage === index + 1
                      ? 'bg-[#3569F6] text-white'
                      : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                  }`}
                >
                  {index + 1}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] disabled:opacity-40"
                aria-label="Halaman berikutnya"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* MODAL BUAT / EDIT BLOG */}
      {modalOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5">
          <div className="flex max-h-[94vh] w-full max-w-155 flex-col overflow-hidden rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-[#E8EEF7] bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    {editingId !== null ? 'Edit Blog KKN' : 'Posting Blog KKN'}
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#8291A8]">
                    {editingId !== null
                      ? 'Perbarui informasi kegiatan KKN Anda.'
                      : 'Dokumentasikan kegiatan dan pengalaman Anda selama KKN.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]"
              >
                <X size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
                <div>
                  <label
                    htmlFor="blog-title"
                    className="mb-1.5 block text-[10px] font-semibold text-[#52627A]"
                  >
                    Judul Postingan <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="blog-title"
                    type="text"
                    value={formData.title}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        title: event.target.value,
                      }))
                    }
                    placeholder="Masukkan judul postingan..."
                    maxLength={150}
                    required
                    className="h-9 w-full rounded-md border border-[#B8CCFF] bg-white px-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <label
                      htmlFor="blog-content"
                      className="block text-[10px] font-semibold text-[#52627A]"
                    >
                      Isi Postingan <span className="text-red-500">*</span>
                    </label>

                    <span className="text-[9px] text-[#8291A8]">
                      {formData.content.length} karakter
                    </span>
                  </div>

                  <textarea
                    id="blog-content"
                    value={formData.content}
                    onChange={(event) =>
                      setFormData((previous) => ({
                        ...previous,
                        content: event.target.value,
                      }))
                    }
                    placeholder="Tuliskan kegiatan atau pengalaman Anda selama KKN..."
                    rows={6}
                    maxLength={5000}
                    required
                    className="w-full resize-none rounded-md border border-[#B8CCFF] bg-white p-3 text-[11px] leading-relaxed text-[#34445E] outline-none placeholder:text-[#91A4BF] transition focus:border-[#3569F6]"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <label className="block text-[10px] font-semibold text-[#52627A]">
                      Foto Kegiatan <span className="text-red-500">*</span>
                    </label>

                    <span className="text-[9px] text-[#8291A8]">
                      Maksimal 5 MB
                    </span>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />

                  {formData.image ? (
                    <div className="overflow-hidden rounded-lg border border-[#DCE7F8]">
                      <img
                        src={formData.image}
                        alt="Pratinjau foto kegiatan"
                        className="max-h-60 w-full bg-[#F8FAFD] object-contain"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8EEF7] p-3">
                        <div className="flex min-w-0 items-center gap-2">
                          <ImagePlus
                            size={16}
                            className="shrink-0 text-[#3569F6]"
                          />
                          <span className="truncate text-[10px] text-[#52627A]">
                            {formData.imageName}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                        >
                          <Upload size={13} />
                          Ganti Foto
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex min-h-[160px] flex-col items-center justify-center rounded-lg border border-dashed border-[#B8CCFF] bg-[#F8FAFD] px-4 py-5 text-center">
                      <div className="mb-2 rounded-lg bg-[#EEF4FF] p-2.5 text-[#3569F6]">
                        <ImagePlus size={20} />
                      </div>

                      <p className="text-[11px] font-semibold text-[#172943]">
                        Pilih Foto Kegiatan
                      </p>

                      <p className="mt-0.5 text-[9px] text-[#91A4BF]">
                        PNG, JPG, JPEG, atau format gambar lainnya
                      </p>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                      >
                        <Upload size={13} />
                        Pilih Foto
                      </button>
                    </div>
                  )}

                  <p className="mt-1.5 text-[9px] text-[#8291A8]">
                    Foto membantu mendokumentasikan kegiatan yang Anda lakukan.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[10px] font-semibold text-red-600"
                  >
                    {error}
                  </div>
                )}
              </div>

              <div className="shrink-0 space-y-2.5 border-t border-[#E8EEF7] bg-white px-5 py-4">
                <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] leading-4 text-amber-800">
                  Fitur simpan, ubah, dan hapus blog belum aktif karena isian
                  form belum sesuai dengan sistem di server.
                </div>

                <div className="flex items-center justify-between gap-3">
                  <p className="text-[9px] text-[#8291A8]">
                    <span className="text-red-500">*</span> Wajib diisi
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={closeModal}
                      className="h-9 shrink-0 whitespace-nowrap rounded-md border border-[#DCE5F1] px-4 text-[10px] font-semibold text-[#52627A] transition hover:bg-[#F4F7FC]"
                    >
                      Batal
                    </button>

                    <button
                      type="submit"
                      disabled
                      aria-disabled="true"
                      title="Fitur simpan, ubah, dan hapus blog belum aktif karena isian form belum sesuai dengan sistem di server."
                      className="inline-flex h-9 shrink-0 cursor-not-allowed items-center justify-center gap-1.5 whitespace-nowrap rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white opacity-50"
                    >
                      <Check size={14} />
                      {editingId !== null ? 'Simpan Perubahan' : 'Posting Blog'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DETAIL BLOG */}
      {detailPost && (
        <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8EEF7] bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    Detail Blog KKN
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#8291A8]">
                    Pratinjau konten postingan kegiatan KKN.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDetailPost(null)}
                aria-label="Tutup detail"
                className="rounded-md p-1.5 text-[#8291A8] hover:bg-[#F4F7FC] hover:text-[#172943]"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              {detailPost.image && (
                <img
                  src={detailPost.image}
                  alt={detailPost.title}
                  className="max-h-72 w-full rounded-lg border border-[#DCE7F8] bg-[#F8FAFD] object-contain"
                />
              )}

              <h3 className="text-[15px] font-bold text-[#172943]">
                {detailPost.title}
              </h3>

              <div className="flex flex-wrap gap-x-4 gap-y-2 text-[10px] text-[#71819B]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={13} className="text-[#3569F6]" />
                  {detailPost.location}
                </span>

                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={13} className="text-[#8EA3C0]" />
                  {formatDate(detailPost.date, detailPost.time)}
                </span>
              </div>

              <div className="border-t border-[#EDF1F7] pt-3.5">
                <p className="whitespace-pre-wrap text-[11px] leading-6 text-[#465670]">
                  {detailPost.content}
                </p>
              </div>

              <p className="text-[10px] text-[#8291A8]">
                Diposting oleh{' '}
                <span className="font-semibold text-[#273750]">
                  {detailPost.author}
                </span>
              </p>

              <div className="flex justify-end gap-2 border-t border-[#E8EEF7] pt-4">
                <button
                  type="button"
                  onClick={() => setDetailPost(null)}
                  className="h-8 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI HAPUS */}
      <DeleteConfirmModal
        isOpen={deleteId !== null}
        title="Konfirmasi Hapus"
        description="Apakah Anda yakin ingin menghapus data ini?"
        confirmLabel="Hapus"
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
