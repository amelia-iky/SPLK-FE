import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import HybridDataBanner from '../common/HybridDataBanner';
import Header from '../layout/header';
import DosenSidebar from './DosenSidebar';
import { Footer } from '../layout/footer';

export default function DosenLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F4F7FC]">
      {/* Backdrop untuk mobile saat sidebar dibuka */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 cursor-default bg-slate-900/50 lg:hidden"
        />
      )}

      {/* Sidebar Khusus Dosen */}
      <div
        className={`fixed inset-y-0 left-0 z-30 shrink-0 overflow-hidden transition-all duration-300 lg:relative lg:inset-auto lg:z-auto lg:translate-x-0 ${sidebarOpen ? 'w-61.25 translate-x-0' : '-translate-x-full lg:w-19'
          }`}
      >
        <DosenSidebar isOpen={sidebarOpen} />
      </div>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

        <main className="hide-scrollbar flex-1 overflow-y-auto">
          <div className="px-4 pt-6 sm:px-8 sm:pt-8">
            <HybridDataBanner />
          </div>
          <Outlet />
        </main>
        <Footer />
      </div>
    </div>
  );
}