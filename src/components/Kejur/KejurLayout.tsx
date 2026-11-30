import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import KejurSidebar from './KejurSidebar';
import Header from '../layout/header';

export default function KejurLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleToggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
    setMobileSidebarOpen((prev) => !prev);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F8FAFC]">
      {/* Backdrop Mobile */}
      {mobileSidebarOpen && (
        <button
          type="button"
          aria-label="Tutup sidebar"
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-20 cursor-default bg-slate-900/50 lg:hidden"
        />
      )}

      {/* Sidebar Khusus Kejur */}
      <div
        className={`
          fixed inset-y-0 left-0 z-30
          w-[245px] shrink-0 overflow-hidden
          transition-transform duration-300
          lg:relative lg:inset-auto lg:z-auto
          lg:translate-x-0
          ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          ${sidebarOpen ? 'lg:w-[245px]' : 'lg:w-[76px]'}
        `}
      >
        <KejurSidebar
          isOpen={sidebarOpen}
          onClose={() => setMobileSidebarOpen(false)}
        />
      </div>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header onToggleSidebar={handleToggleSidebar} />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-[1500px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
