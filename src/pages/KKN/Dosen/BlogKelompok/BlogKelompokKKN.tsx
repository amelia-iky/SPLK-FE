import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  MapPin,
  Search,
  UserRound,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import HybridDataBanner from '../../../../components/common/HybridDataBanner';
import { kknService } from '../../../../services';
import { setDummyFallbackStatus } from '../../../../services/api';

import { INITIAL_BLOG_KKN, type BlogKKNItem } from '../components/dosenKKNData';

const ITEMS_PER_PAGE = 5;

export default function BlogKelompokKKN() {
  const [blogList, setBlogList] = useState<BlogKKNItem[]>(INITIAL_BLOG_KKN);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPost, setSelectedPost] = useState<BlogKKNItem | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const res = await kknService.listBlog({ limit: 100 });
        if (!active) return;

        const mapped: BlogKKNItem[] = (res.data ?? []).map((item) => ({
          id: item.id,
          title: item.judul,
          content: item.isi,
          author: item.penulis || 'Mahasiswa KKN',
          location:
            item.lokasi || item.nama_desa || item.nama_kelompok || 'Desa Bakas',
          date: item.created_at ? item.created_at.slice(0, 10) : '-',
          time: item.created_at ? item.created_at.slice(11, 16) : '-',
          image: item.foto_url || '',
        }));

        if (mapped.length > 0) {
          setBlogList(mapped);
          setDummyFallbackStatus(false);
        } else {
          setBlogList(INITIAL_BLOG_KKN);
          setDummyFallbackStatus(true);
        }
      } catch {
        if (active) {
          setBlogList(INITIAL_BLOG_KKN);
          setDummyFallbackStatus(true);
        }
      }
    })();

    return () => {
      active = false;
      setDummyFallbackStatus(false);
    };
  }, []);

  // PENCARIAN BLOG
  const filteredBlogs = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();

    return blogList.filter((post) =>
      `${post.title} ${post.location} ${post.author} ${post.content}`
        .toLowerCase()
        .includes(keyword),
    );
  }, [blogList, searchTerm]);

  // PAGINATION
  const totalPages = Math.max(
    1,
    Math.ceil(filteredBlogs.length / ITEMS_PER_PAGE),
  );

  const safePage = Math.min(currentPage, totalPages);

  const paginatedBlogs = filteredBlogs.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE,
  );

  // RINGKASAN ISI BLOG
  const getSummary = (content: string) => {
    const plainText = content
      .replace(/<[^>]*>/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (plainText.length > 180) {
      return `${plainText.substring(0, 180)}...`;
    }

    return plainText;
  };

  // FORMAT TANGGAL
  const formatDate = (date: string) => {
    if (!date) return '-';

    return date;
  };

  return (
    <div className="min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7">
      <div className="w-full space-y-5">
        {/* CARD JUDUL DAN DESKRIPSI */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-bold tracking-[-0.4px] text-[#172943]">
              Publikasi Kegiatan Kelompok KKN
            </h1>

            <p className="mt-2 text-[12px] leading-5 text-[#71819B]">
              Dokumentasi kegiatan dan publikasi mahasiswa KKN di Desa Bakas.
            </p>
          </div>

          <div className="inline-flex w-fit shrink-0 items-center rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3 py-2">
            <span className="text-[10px] font-semibold text-[#3569F6]">
              Total Blog Post: {blogList.length}
            </span>
          </div>
        </div>

        <HybridDataBanner />

        {/* CARD PENCARIAN */}
        <div className="rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="px-4 pb-3 pt-4 sm:px-5">
            <h2 className="text-[13px] font-bold text-[#172943]">
              Daftar Publikasi Kegiatan
            </h2>

            <p className="mt-1 text-[11px] text-[#71819B]">
              Cari dan lihat dokumentasi kegiatan mahasiswa KKN.
            </p>
          </div>

          <div className="px-4 pb-4 sm:px-5">
            <div className="flex h-9 w-full max-w-130 items-center gap-2 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3">
              <Search size={15} className="shrink-0 text-[#8EA3C0]" />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari judul atau lokasi kegiatan..."
                className="w-full bg-transparent text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF]"
              />
            </div>
          </div>
        </div>

        {/* DAFTAR BLOG */}
        <div className="space-y-3">
          {paginatedBlogs.length > 0 ? (
            paginatedBlogs.map((post) => (
              <article
                key={post.id}
                className="overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white p-3 shadow-[0_2px_5px_rgba(31,52,80,0.06)] transition hover:shadow-[0_4px_10px_rgba(31,52,80,0.09)] sm:p-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                  {/* GAMBAR BLOG */}
                  <div className="relative h-[150px] w-full shrink-0 overflow-hidden rounded-md bg-gradient-to-br from-[#DCEAFF] via-[#EAF2FF] to-[#C9DCFF] sm:h-[112px] sm:w-[148px]">
                    {post.image ? (
                      <img
                        src={post.image}
                        alt={post.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <BookOpen
                          size={34}
                          strokeWidth={1.3}
                          className="text-[#8BA9D8]"
                        />
                      </div>
                    )}

                    <span className="absolute left-2 top-2 rounded-md border border-white/70 bg-white/90 px-2 py-1 text-[9px] font-semibold text-[#3569F6]">
                      Dokumentasi
                    </span>
                  </div>

                  {/* INFORMASI BLOG */}
                  <div className="flex min-w-0 flex-1 flex-col">
                    {/* LOKASI */}
                    <div className="mb-1.5 flex items-center gap-1.5">
                      <MapPin size={12} className="shrink-0 text-[#8295B0]" />

                      <span className="text-[10px] text-[#8291A8]">
                        {post.location || 'Lokasi tidak tersedia'}
                      </span>
                    </div>

                    {/* JUDUL */}
                    <h3 className="text-[13px] font-bold leading-5 text-[#172943]">
                      {post.title}
                    </h3>

                    {/* RINGKASAN */}
                    <p className="mt-1 line-clamp-2 text-[11px] leading-[19px] text-[#71819B]">
                      {getSummary(post.content)}
                    </p>

                    {/* INFORMASI PENULIS DAN TANGGAL */}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                      <div className="flex items-center gap-1.5">
                        <UserRound size={12} className="text-[#91A4BF]" />

                        <span className="text-[10px] text-[#8291A8]">
                          {post.author || 'Mahasiswa KKN'}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <CalendarDays size={12} className="text-[#91A4BF]" />

                        <span className="text-[10px] text-[#8291A8]">
                          {formatDate(post.date)}
                        </span>
                      </div>
                    </div>

                    {/* TOMBOL BACA */}
                    <div className="mt-3 flex justify-end sm:mt-auto sm:pt-3">
                      <button
                        type="button"
                        onClick={() => setSelectedPost(post)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#B8CCFF] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#3569F6] transition hover:bg-[#EEF4FF]"
                      >
                        <Eye size={13} />
                        Baca selengkapnya
                        <ArrowUpRight size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-[10px] border border-[#B8CCFF] bg-white px-4 py-12 text-center shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF]">
                <BookOpen size={22} className="text-[#8EA3C0]" />
              </div>

              <p className="mt-3 text-[12px] font-semibold text-[#52627A]">
                Blog tidak ditemukan
              </p>

              <p className="mt-1 text-[10px] text-[#91A0B5]">
                Tidak ada publikasi yang sesuai dengan pencarian.
              </p>
            </div>
          )}
        </div>

        {/* FOOTER DAN PAGINATION */}
        <div className="rounded-[10px] border border-[#B8CCFF] bg-white px-4 py-3 shadow-[0_2px_5px_rgba(31,52,80,0.06)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[10px] text-[#8291A8]">
              Menampilkan{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredBlogs.length > 0
                  ? (safePage - 1) * ITEMS_PER_PAGE + 1
                  : 0}
                {'–'}
                {Math.min(safePage * ITEMS_PER_PAGE, filteredBlogs.length)}
              </span>{' '}
              dari{' '}
              <span className="font-semibold text-[#52627A]">
                {filteredBlogs.length}
              </span>{' '}
              publikasi
            </p>

            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((current) => Math.max(1, current - 1))
                }
                disabled={safePage === 1}
                aria-label="Halaman sebelumnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={14} />
              </button>

              {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                (number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setCurrentPage(number)}
                    className={`flex h-7 min-w-7 items-center justify-center rounded-md px-2 text-[10px] font-semibold transition ${
                      safePage === number
                        ? 'bg-[#3569F6] text-white'
                        : 'border border-[#DCE5F1] text-[#71819B] hover:bg-[#F4F7FC]'
                    }`}
                  >
                    {number}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={safePage === totalPages}
                aria-label="Halaman berikutnya"
                className="flex h-7 w-7 items-center justify-center rounded-md border border-[#DCE5F1] text-[#71819B] transition hover:bg-[#F4F7FC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL DETAIL BLOG */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-[140] flex items-center justify-center bg-slate-900/45 p-3 sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedPost(null);
            }
          }}
        >
          <div className="max-h-[90vh] w-full max-w-160 overflow-y-auto rounded-xl border border-[#DCE5F1] bg-white shadow-2xl">
            {/* HEADER MODAL */}
            <div className="flex items-start justify-between border-b border-[#E8EEF7] px-4 py-4 sm:px-5">
              <div>
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
                    <Eye size={17} />
                  </div>
                  <h2 className="text-[14px] font-bold text-[#172943]">
                    Detail Publikasi Kegiatan
                  </h2>
                </div>

                <p className="mt-1 text-[10px] text-[#8291A8]">
                  Informasi lengkap dokumentasi kegiatan mahasiswa KKN.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                aria-label="Tutup detail"
                className="rounded-md p-1 text-slate-500 transition hover:bg-slate-100"
              >
                <X size={17} />
              </button>
            </div>

            {/* ISI MODAL */}
            <div className="space-y-4 px-4 py-5 sm:px-5">
              {/* GAMBAR */}
              {selectedPost.image && (
                <div className="h-[190px] w-full overflow-hidden rounded-lg bg-[#EEF4FF]">
                  <img
                    src={selectedPost.image}
                    alt={selectedPost.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              {/* KATEGORI */}
              <div>
                <span className="inline-flex rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-2.5 py-1 text-[9px] font-semibold text-[#3569F6]">
                  Dokumentasi Kegiatan
                </span>
              </div>

              {/* JUDUL */}
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8291A8]">
                  Judul Publikasi
                </p>

                <h3 className="mt-1.5 text-[15px] font-bold leading-6 text-[#172943]">
                  {selectedPost.title}
                </h3>
              </div>

              {/* INFORMASI PENULIS */}
              <div className="grid grid-cols-1 gap-3 rounded-lg border border-[#E5ECF5] bg-[#F8FAFD] p-3 sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <UserRound
                    size={14}
                    className="mt-0.5 shrink-0 text-[#8295B0]"
                  />

                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                      Penulis
                    </p>

                    <p className="mt-1 text-[10px] font-medium text-[#354760]">
                      {selectedPost.author || 'Mahasiswa KKN'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <CalendarDays
                    size={14}
                    className="mt-0.5 shrink-0 text-[#8295B0]"
                  />

                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                      Tanggal
                    </p>

                    <p className="mt-1 text-[10px] font-medium text-[#354760]">
                      {formatDate(selectedPost.date)}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2 sm:col-span-2">
                  <MapPin
                    size={14}
                    className="mt-0.5 shrink-0 text-[#8295B0]"
                  />

                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                      Lokasi Kegiatan
                    </p>

                    <p className="mt-1 text-[10px] font-medium text-[#354760]">
                      {selectedPost.location || 'Lokasi tidak tersedia'}
                    </p>
                  </div>
                </div>

                {selectedPost.time && (
                  <div className="flex items-start gap-2 sm:col-span-2">
                    <Clock
                      size={14}
                      className="mt-0.5 shrink-0 text-[#8295B0]"
                    />

                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-wide text-[#8291A8]">
                        Waktu
                      </p>

                      <p className="mt-1 text-[10px] font-medium text-[#354760]">
                        {selectedPost.time}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* ISI BLOG */}
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide text-[#8291A8]">
                  Isi Publikasi
                </p>

                <div className="mt-2 whitespace-pre-line rounded-lg border border-[#E5ECF5] bg-[#F8FAFD] p-4 text-[11px] leading-6 text-[#465670]">
                  {selectedPost.content}
                </div>
              </div>
            </div>

            {/* FOOTER MODAL */}
            <div className="flex justify-end border-t border-[#E8EEF7] px-4 py-3 sm:px-5">
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="h-8 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white transition hover:bg-[#2857E4]"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
