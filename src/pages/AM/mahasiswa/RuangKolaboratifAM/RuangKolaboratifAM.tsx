import { FileText, MessageSquare, Paperclip, Send, UserRound } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import HybridDataBanner from '../../../../components/common/HybridDataBanner';
import { amService } from '../../../../services';
import type { PesanKolaboratifAMItem, RuangKolaboratifAMItem } from '../../../../services/am.service';

type Participant = {
  id: number;
  role: string;
  name: string;
  subtitle: string;
};

type ChatMessage = {
  id: number;
  sender: 'student';
  text: string;
  time: string;
  fileName?: string;
};

const participants: Participant[] = [
  {
    id: 1,
    role: 'DOSEN PEMBIMBING 1',
    name: 'Dr. I Gede Ketut Arya, S.Pd., M.Kom.',
    subtitle: 'Dosen Pembimbing Lapangan • NIP: 197805122005001002 • SMA Negeri 1 Singaraja',
  },
  {
    id: 2,
    role: 'DOSEN PEMBIMBING 2',
    name: 'Made Sri Wahyuni, M.Pd.',
    subtitle: 'Dosen Pembimbing Lapangan',
  },
  {
    id: 3,
    role: 'DOSEN PEMBIMBING 3',
    name: 'I Wayan Sukadana, M.Kom.',
    subtitle: 'Dosen Pembimbing Lapangan',
  },
  {
    id: 4,
    role: 'GURU PAMONG',
    name: 'Drs. Ketut Merta, M.P.',
    subtitle: 'Guru Pamong • SMA Negeri 1 Singaraja',
  },
];

export default function RuangKolaboratifAM() {
  const [activeParticipantId, setActiveParticipantId] = useState(1);
  const [messagesByParticipant, setMessagesByParticipant] = useState<Record<number, ChatMessage[]>>(
    {}
  );
  const [messageInput, setMessageInput] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [ruangList, setRuangList] = useState<RuangKolaboratifAMItem[]>([]);

  const loadRuang = useCallback(async () => {
    try {
      const res = await amService.listRuangKolaboratif();
      const rooms = Array.isArray(res?.data) ? res.data : [];
      setRuangList(rooms);
      if (rooms.length > 0) {
        const firstRoom = rooms[0];
        const msgRes = await amService.listPesanKolaboratif(firstRoom.id);
        const msgs = Array.isArray(msgRes?.data) ? msgRes.data : [];
        setMessagesByParticipant((prev) => ({
          ...prev,
          [activeParticipantId]: msgs.map((m: PesanKolaboratifAMItem) => ({
            id: m.id,
            sender: 'student',
            text: m.isi_pesan,
            time: new Date(m.created_at).toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            fileName: m.lampiran_nama ?? undefined,
          })),
        }));
      }
    } catch {
      // Gunakan fallback state lokal jika ruang kolaboratif belum tersedia di BE
    }
  }, [activeParticipantId]);

  useEffect(() => {
    void loadRuang();
  }, [loadRuang]);

  const activeParticipant = participants.find(
    (participant) => participant.id === activeParticipantId
  )!;

  const messages = messagesByParticipant[activeParticipantId] ?? [];

  const sendMessage = async () => {
    const text = messageInput.trim();

    if (!text && !selectedFile) return;

    const targetRoom = ruangList[0];
    if (targetRoom) {
      try {
        await amService.createPesanKolaboratif(
          targetRoom.id,
          text,
          selectedFile ?? undefined,
        );
        await loadRuang();
      } catch {
        // Fallback ke state lokal jika gagal mengirim ke backend
      }
    } else {
      const newMessage: ChatMessage = {
        id: Date.now(),
        sender: 'student',
        text,
        time:
          new Date().toLocaleTimeString('id-ID', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Asia/Makassar',
          }) + ' WITA',
        fileName: selectedFile?.name,
      };

      setMessagesByParticipant((current) => ({
        ...current,
        [activeParticipantId]: [...(current[activeParticipantId] ?? []), newMessage],
      }));
    }

    setMessageInput('');
    setSelectedFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }

    window.setTimeout(() => {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className='min-h-[calc(100vh-62px)] bg-[#F4F7FC] p-4 sm:p-6 lg:p-7'>
      <div className='w-full'>
        {/* JUDUL HALAMAN */}
        <div className='mb-5'>
          <h1 className='text-[22px] font-bold tracking-[-0.4px] text-[#172943]'>
            Ruang Kolaboratif Asistensi Mengajar
          </h1>
          <p className='mt-2 text-[12px] leading-5 text-[#71819B]'>
            Komunikasi dengan dosen pembimbing dan guru pamong selama pelaksanaan Asistensi
            Mengajar.
          </p>
        </div>

        <HybridDataBanner />

        {/* DAFTAR PESERTA */}
        <div className='mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4'>
          {participants.map((participant) => {
            const active = participant.id === activeParticipantId;

            return (
              <button
                key={participant.id}
                type='button'
                onClick={() => setActiveParticipantId(participant.id)}
                className={`flex min-w-0 items-center gap-3 rounded-[10px] border p-3 text-left transition ${
                  active
                    ? 'border-[#3569F6] bg-[#EEF4FF] ring-1 ring-[#3569F6]'
                    : 'border-[#B8CCFF] bg-white hover:border-[#3569F6] hover:bg-[#EEF4FF]/40'
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md ${
                    active ? 'bg-[#3569F6] text-white' : 'bg-[#EEF4FF] text-[#3569F6]'
                  }`}
                >
                  <UserRound size={17} />
                </div>

                <div className='min-w-0 flex-1'>
                  <p className='mb-1 text-[9px] font-bold tracking-wide text-[#8291A8]'>
                    {participant.role}
                  </p>

                  <p className='wrap-break-word text-[10px] font-semibold leading-relaxed text-[#172943]'>
                    {participant.name}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* PANEL PERCAKAPAN */}
        <div className='overflow-hidden rounded-[10px] border border-[#B8CCFF] bg-white shadow-[0_2px_5px_rgba(31,52,80,0.06)]'>
          {/* HEADER CHAT */}
          <div className='flex items-center gap-3 border-b border-[#E8EEF7] px-4 py-4 sm:px-5'>
            <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]'>
              <UserRound size={18} />
            </div>

            <div className='min-w-0 flex-1'>
              <h2 className='text-[13px] font-bold text-[#172943]'>{activeParticipant.name}</h2>

              <p className='mt-1 text-[11px] leading-relaxed text-[#71819B]'>
                {activeParticipant.subtitle}
              </p>
            </div>
          </div>

          {/* AREA CHAT */}
          <div className='flex min-h-[390px] flex-col px-4 py-4 sm:px-5'>
            {messages.length > 0 && (
              <div className='mb-5 flex justify-center'>
                <span className='rounded-full border border-[#B8CCFF] bg-[#EEF4FF] px-3 py-1 text-[9px] text-[#71819B]'>
                  Hari ini, 14 Oktober 2026
                </span>
              </div>
            )}

            <div className='flex-1 space-y-5'>
              {messages.length === 0 ? (
                <div className='flex h-full min-h-75 flex-col items-center justify-center'>
                  <div className='mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4FF] text-[#3569F6]'>
                    <MessageSquare size={22} />
                  </div>
                  <p className='text-[11px] font-semibold text-[#52627A]'>Belum ada pesan</p>
                  <p className='mt-1 text-[10px] text-[#91A0B5]'>
                    Mulai percakapan dengan {activeParticipant.name}.
                  </p>
                </div>
              ) : (
                messages.map((message) => (
                  <div key={message.id} className='flex flex-col items-end'>
                    <p className='mb-1.5 text-[9px] font-medium text-[#8291A8]'>Anda (Mahasiswa)</p>

                    <div className='max-w-[92%] rounded-xl rounded-tr-sm bg-[#3569F6] px-3 py-2.5 text-[11px] leading-relaxed text-white sm:max-w-[75%]'>
                      {message.text && <p>{message.text}</p>}

                      {message.fileName && (
                        <div className='mt-2 flex items-center gap-2 rounded-md bg-[#2558d9] p-2'>
                          <FileText size={15} />
                          <span className='break-all text-[10px]'>{message.fileName}</span>
                        </div>
                      )}
                    </div>

                    <p className='mt-1 text-[9px] text-[#91A0B5]'>{message.time} • Terkirim</p>
                  </div>
                ))
              )}

              <div ref={chatEndRef} />
            </div>
          </div>

          {/* INPUT PESAN */}
          <div className='border-t border-[#E8EEF7] bg-white p-3 sm:p-4'>
            {selectedFile && (
              <div className='mb-2 flex items-center justify-between gap-3 rounded-md border border-[#B8CCFF] bg-[#EEF4FF] px-3 py-2'>
                <div className='flex min-w-0 items-center gap-2 text-[10px] text-[#465670]'>
                  <FileText size={14} className='shrink-0 text-[#3569F6]' />
                  <span className='truncate'>{selectedFile.name}</span>
                </div>

                <button
                  type='button'
                  onClick={() => {
                    setSelectedFile(null);

                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                  aria-label='Hapus lampiran'
                  className='shrink-0 text-[#8291A8] hover:text-rose-500'
                >
                  ×
                </button>
              </div>
            )}

            <div className='flex items-center gap-2'>
              <input
                ref={fileInputRef}
                type='file'
                className='hidden'
                onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)}
              />

              <button
                type='button'
                onClick={() => fileInputRef.current?.click()}
                title='Lampirkan file'
                aria-label='Lampirkan file'
                className='flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#B8CCFF] bg-white text-[#3569F6] transition hover:bg-[#EEF4FF]'
              >
                <Paperclip size={15} />
              </button>

              <input
                type='text'
                value={messageInput}
                onChange={(event) => setMessageInput(event.target.value)}
                onKeyDown={handleKeyDown}
                placeholder='Ketik pesan Anda... (Tekan Enter untuk mengirim)'
                className='h-9 min-w-0 flex-1 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3 text-[11px] text-[#34445E] outline-none transition placeholder:text-[#91A4BF] focus:border-[#3569F6] focus:bg-white'
              />

              <button
                type='button'
                disabled
                aria-disabled='true'
                title='Fitur kirim pesan belum aktif karena format ruang diskusi pada server belum sesuai dengan tampilan chat ini.'
                className='inline-flex h-9 shrink-0 cursor-not-allowed items-center justify-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[10px] font-semibold text-white opacity-50'
              >
                Kirim
                <Send size={12} />
              </button>
            </div>
            <p className='mt-2 text-[10px] text-amber-700'>
              Fitur kirim pesan belum aktif karena format ruang diskusi pada server belum sesuai dengan tampilan chat ini.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
