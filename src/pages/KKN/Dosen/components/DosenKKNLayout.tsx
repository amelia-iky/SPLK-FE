import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import HybridDataBanner from '../../../../components/common/HybridDataBanner';
import Header from '../../../../components/layout/header';
import DosenKKNSidebar from './DosenKKNSidebar';
import { Footer } from '../../../../components/layout/footer';

export default function DosenKKNLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F4F7FC]">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-20 cursor-default bg-slate-900/50 lg:hidden"
        />
      )}

      {/* Sidebar container */}
      <div
        className={`fixed inset-y-0 left-0 z-30 shrink-0 overflow-hidden transition-transform duration-300 lg:relative lg:inset-auto lg:z-auto lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
      >
        <DosenKKNSidebar isOpen={sidebarOpen} />
      </div>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />

        <main className="hide-scrollbar flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <div className="w-full">
            <HybridDataBanner />
            <Outlet />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}