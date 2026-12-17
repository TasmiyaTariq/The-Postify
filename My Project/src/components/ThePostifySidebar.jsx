
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

const ThePostifySidebar = ({ isOpen, onClose }) => {
  const location = useLocation();

  const [unreadCount, setUnreadCount] = useState(0);

  const [profileName, setProfileName] = useState(
    "Postify User"
  );

  useEffect(() => {
    const loadSidebarData = () => {
      // Notifications
      const savedNotifications = JSON.parse(
        localStorage.getItem("thePostifyNotifications") ||
          "[]"
      );

      const unread = savedNotifications.filter(
        (notification) => !notification.read
      ).length;

      setUnreadCount(unread);

      // Profile
      const savedProfile = JSON.parse(
        localStorage.getItem("thePostifyProfile") || "null"
      );

      if (savedProfile?.fullName?.trim()) {
        setProfileName(savedProfile.fullName.trim());
      } else {
        setProfileName("Tasmiya Tariq");
      }
    };

    // First load
    loadSidebarData();

    // Browser storage changes
    window.addEventListener(
      "storage",
      loadSidebarData
    );

    // Same-tab custom changes
    window.addEventListener(
      "thePostifyDataUpdated",
      loadSidebarData
    );

    return () => {
      window.removeEventListener(
        "storage",
        loadSidebarData
      );

      window.removeEventListener(
        "thePostifyDataUpdated",
        loadSidebarData
      );
    };
  }, []);

  const navItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: "⌂",
    },
    {
      name: "Create Post",
      path: "/create-post",
      icon: "+",
    },
    {
      name: "Content Library",
      path: "/content-library",
      icon: "✦",
    },
    {
      name: "Schedule",
      path: "/schedule",
      icon: "◷",
    },
    {
      name: "Platforms",
      path: "/platforms",
      icon: "◎",
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: "◒",
    },
    {
      name: "Notifications",
      path: "/notifications",
      icon: "!",
      badge: unreadCount,
    },
    {
      name: "Settings",
      path: "/settings",
      icon: "⚙",
    },
  ];

  const isActive = (path) => {
    if (path === "/dashboard") {
      return location.pathname === "/dashboard";
    }

    return location.pathname.startsWith(path);
  };

  const handleLogout = () => {
    localStorage.removeItem("thePostifyAuthenticated");
    localStorage.removeItem("thePostifyRememberMe");

    onClose();

    window.location.href = "/sign-in";
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[270px] flex-col border-r border-cyan-400/20 bg-black transition-transform duration-300 ${
          isOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Brand */}
        <div className="flex h-[88px] items-center justify-between border-b border-cyan-400/10 px-6">
          <Link
            to="/dashboard"
            onClick={onClose}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-cyan-600 text-sm font-black text-black shadow-lg shadow-cyan-500/20">
              P
            </div>

            <div>
              <h1 className="text-lg font-bold text-white">
                The Postify
              </h1>

              <p className="text-[10px] uppercase tracking-[0.18em] text-slate-600">
                Content Workspace
              </p>
            </div>
          </Link>

          {/* Mobile Close */}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-cyan-400/10 hover:text-cyan-300 lg:hidden"
          >
            ✕
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-600">
            Workspace
          </p>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const active = isActive(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition duration-300 ${
                    active
                      ? "bg-gradient-to-r from-cyan-500/15 to-cyan-400/5 text-white"
                      : "text-slate-500 hover:bg-cyan-400/[0.05] hover:text-white"
                  }`}
                >
                  {/* Active indicator */}
                  {active && (
                    <span className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-full bg-gradient-to-b from-cyan-300 to-cyan-600" />
                  )}

                  {/* Icon */}
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm transition ${
                      active
                        ? "bg-gradient-to-br from-cyan-400/20 to-cyan-600/10 text-cyan-300"
                        : "bg-white/[0.03] text-slate-500 group-hover:bg-cyan-400/[0.08] group-hover:text-cyan-200"
                    }`}
                  >
                    {item.icon}
                  </span>

                  {/* Name */}
                  <span className="flex-1">
                    {item.name}
                  </span>

                  {/* Notification Badge */}
                  {item.badge > 0 && (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-cyan-500 px-1.5 text-[10px] font-bold text-black shadow-lg shadow-cyan-500/20">
                      {item.badge > 9 ? "9+" : item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Create CTA */}
          <div className="mt-8 rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-cyan-500/[0.08] to-cyan-900/[0.08] p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-cyan-600/20 text-cyan-300">
              ✨
            </div>

            <h3 className="mt-4 text-sm font-semibold text-white">
              Create something new
            </h3>

            <p className="mt-1 text-xs leading-5 text-slate-400">
              Write, schedule and manage your next post.
            </p>

            <Link
              to="/create-post"
              onClick={onClose}
              className="mt-4 block rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-600 px-4 py-2.5 text-center text-xs font-semibold text-black transition hover:scale-[1.01]"
            >
              Create Post
            </Link>
          </div>
        </div>

        {/* User Profile */}
        <div className="border-t border-cyan-400/10 p-4">
          <Link
            to="/settings"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl p-3 transition hover:bg-cyan-400/[0.05]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-cyan-300 to-cyan-600 text-sm font-bold text-black">
              {profileName.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">
                {profileName}
              </p>

              <p className="truncate text-xs text-slate-600">
                Workspace account
              </p>
            </div>

            <span className="text-slate-600 transition group-hover:text-cyan-300">
              →
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/5">
              ↪
            </span>

            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default ThePostifySidebar;
