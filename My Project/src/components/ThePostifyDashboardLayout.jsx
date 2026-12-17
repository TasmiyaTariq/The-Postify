
import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import ThePostifySidebar from "./ThePostifySidebar";

const ThePostifyDashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-black text-white">
      <ThePostifySidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-[270px]">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="fixed left-4 top-4 z-30 flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-black/90 text-cyan-200 shadow-xl shadow-cyan-500/10 backdrop-blur-xl transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-300 lg:hidden"
          aria-label="Open navigation"
        >
          ☰
        </button>

        {/* Page Content */}
        <Outlet />
      </div>
    </div>
  );
};

export default ThePostifyDashboardLayout;
