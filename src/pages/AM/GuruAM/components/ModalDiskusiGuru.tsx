import { useState } from 'react';
import { X, Send, User, ShieldCheck, Info } from 'lucide-react';
import type { MahasiswaGuruAM } from './guruAMData';

interface ModalDiskusiGuruProps {
  isOpen: boolean;
  onClose: () => void;
  student: MahasiswaGuruAM | null;
  activityTitle: string;
}

interface ChatMessage {
  id: number;
  sender: string;
  role: 'Dosen Pembimbing' | 'Guru Pamong' | 'Mahasiswa';
  message: string;
  timestamp: string;
}

export default function ModalDiskusiGuru({
  isOpen,
  onClose,
  student,
  activityTitle,
}: ModalDiskusiGuruProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: 'Dr. I Gede Wirawan, S.Kom., M.T. (Dosen Pembimbing AM)',
      role: 'Dosen Pembimbing',
      message:
        'Selamat pagi Ibu Pamong dan adik-adik mahasiswa. Mohon laporkan progres kegiatan observasi kultur sekolah dan koordinasikan penyusunan instrumen tugas mengajar.',
      timestamp: '18 Okt 2026, 08:15',
    },
    {
      id: 2,
      sender: student?.guruPamong
        ? `${student.guruPamong} (Guru Pamong)`
        : 'Dra. Ni Ketut Sekarini, M.Pd. (Guru Pamong)',
      role: 'Guru Pamong',
      message:
        'Selamat pagi Pak Dosen. Mahasiswa sudah kami bimbing untuk adaptasi kurikulum dan penyusunan modul ajar di kelas 3 dan 4.',
      timestamp: '18 Okt 2026, 08:45',
    },
    {
      id: 3,
      sender: student ? `${student.nama} (Mahasiswa)` : 'Mahasiswa',
      role: 'Mahasiswa',
      message:
        'Terima kasih banyak Ibu Pamong dan Pak Wirawan atas arahannya. Kami siap menjalankan jadwal asistensi mengajar besok pagi.',
      timestamp: '18 Okt 2026, 09:05',
    },
  ]);

  const [inputMsg, setInputMsg] = useState('');

  if (!isOpen || !student) return null;

  const handleSend = () => {
    if (!inputMsg.trim()) return;
    const newMsg: ChatMessage = {
      id: Date.now(),
      sender: student.guruPamong
        ? `${student.guruPamong} (Guru Pamong)`
        : 'Dra. Ni Ketut Sekarini, M.Pd. (Guru Pamong)',
      role: 'Guru Pamong',
      message: inputMsg.trim(),
      timestamp: 'Baru saja',
    };
    setMessages((prev) => [...prev, newMsg]);
    setInputMsg('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        {/* HEADER MODAL */}
        <div className="flex items-center justify-between border-b border-[#DCE7F8] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#3569F6]">
              <Info size={17} />
            </div>
          <div>
            <h2 className="text-[15px] font-bold text-[#172943]">
              Diskusi Daring Pembimbingan (Guru Pamong)
            </h2>
            <p className="mt-1 text-[11px] text-[#71819B]">
              {student.nama} ({student.nim}) — {activityTitle}
            </p>
          </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* BODY MODAL */}
        <div className="overflow-y-auto px-5 py-5 space-y-4">
          {/* Card Info Mahasiswa */}
          <div className="rounded-[10px] border border-[#B8CCFF] bg-[#FAFBFF] p-3 text-[11px]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-[#71819B]">Mahasiswa: </span>
                <span className="font-semibold text-[#172943]">{student.nama}</span>{' '}
                <span className="text-[#3569F6]">({student.nim})</span>
              </div>
              <div>
                <span className="text-[#71819B]">Sekolah Sasaran: </span>
                <span className="font-semibold text-[#172943]">{student.sekolah}</span>
              </div>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="h-[340px] overflow-y-auto rounded-[10px] border border-[#B8CCFF] bg-[#FAFBFF] p-4 space-y-3.5">
            {messages.map((msg) => {
              const isPamong = msg.role === 'Guru Pamong';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isPamong ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-1.5 mb-1 text-[10px] text-[#71819B]">
                    {isPamong ? (
                      <ShieldCheck size={12} className="text-[#3569F6]" />
                    ) : (
                      <User size={12} className="text-[#8EA3C0]" />
                    )}
                    <span className="font-semibold text-[#172943]">{msg.sender}</span>
                    <span>•</span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <div
                    className={`max-w-[85%] rounded-lg px-3.5 py-2 text-[11px] leading-relaxed shadow-sm ${
                      isPamong
                        ? 'bg-[#3569F6] text-white rounded-tr-none'
                        : 'bg-white border border-[#DCE7F8] text-[#34445E] rounded-tl-none'
                    }`}
                  >
                    {msg.message}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chat Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              placeholder="Tuliskan arahan bimbingan atau catatan untuk mahasiswa..."
              className="h-9 flex-1 rounded-md border border-[#B8CCFF] bg-[#E7F0FC] px-3 text-[11px] text-[#34445E] outline-none placeholder:text-[#91A4BF] focus:border-[#3569F6] focus:ring-1 focus:ring-blue-100"
            />
            <button
              type="submit"
              className="flex h-9 items-center gap-1.5 rounded-md bg-[#3569F6] px-4 text-[11px] font-semibold text-white transition hover:bg-[#2857E4]"
            >
              <Send size={13} />
              Kirim
            </button>
          </form>
        </div>

        {/* FOOTER MODAL */}
        <div className="flex justify-end gap-2 border-t border-[#DCE7F8] px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-md border border-[#B8CCFF] px-4 text-[11px] font-semibold text-[#52627A] transition hover:bg-[#EEF4FF]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
