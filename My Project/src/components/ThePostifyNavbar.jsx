
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const ThePostifyNavbar = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // =========================
  // FETCH UNREAD NOTIFICATIONS
  // =========================
  const fetchUnreadNotifications = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/notifications"
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to fetch notifications"
        );
      }

      const notifications = Array.isArray(
        data.notifications
      )
        ? data.notifications
        : [];

      const unread = notifications.filter(
        (notification) => !notification.read
      ).length;

      setUnreadCount(unread);
    } catch (error) {
      console.error(
        "Fetch unread notifications error:",
        error
      );
    }
  };

  // =========================
  // LOAD NOTIFICATIONS
  // =========================
  useEffect(() => {
    fetchUnreadNotifications();

    // Refresh notification count every 10 seconds
    const interval = setInterval(() => {
      fetchUnreadNotifications();
    }, 10000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  const scrollToSection = (id) => {
    setMobileOpen(false);

    const currentPath = window.location.pathname;

    // Agar Home Page par hain
    if (currentPath === "/") {
      const section = document.getElementById(id);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    } else {
      // Agar kisi aur page par hain to Home par le jao
      window.location.href = `/#${id}`;
    }
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-50 border-b border-cyan-400/20 bg-black/85 shadow-lg shadow-cyan-500/10 backdrop-blur-xl">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          to="/"
          onClick={closeMobileMenu}
          className="flex shrink-0 items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300 to-cyan-600 font-black text-black shadow-lg shadow-cyan-500/30 transition duration-300 hover:scale-105">
            P
          </div>

          <div className="hidden sm:block">
            <p className="text-base font-bold text-white">
              The{" "}
              <span className="bg-gradient-to-r from-cyan-300 to-cyan-500 bg-clip-text text-transparent">
                Postify
              </span>
            </p>

            <p className="text-[9px] uppercase tracking-[0.2em] text-cyan-300">
              Content Workspace
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          <button
            type="button"
            onClick={() => scrollToSection("ai-studio")}
            className="rounded-lg px-3 py-2 text-sm text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
          >
            AI Studio
          </button>

          <button
            type="button"
            onClick={() => scrollToSection("platforms")}
            className="rounded-lg px-3 py-2 text-sm text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
          >
            Platforms
          </button>

          <button
            type="button"
            onClick={() => scrollToSection("how-it-works")}
            className="rounded-lg px-3 py-2 text-sm text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
          >
            How It Works
          </button>

          <button
            type="button"
            onClick={() => scrollToSection("about")}
            className="rounded-lg px-3 py-2 text-sm text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
          >
            About
          </button>

          <button
            type="button"
            onClick={() => scrollToSection("contact")}
            className="rounded-lg px-3 py-2 text-sm text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
          >
            Contact
          </button>
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">

          {/* Notifications */}
          <Link
            to="/notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-lg text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
            aria-label="Notifications"
          >
            🔔

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-black bg-cyan-500 px-1 text-[9px] font-bold text-black shadow-lg shadow-cyan-500/30">
                {unreadCount > 99
                  ? "99+"
                  : unreadCount}
              </span>
            )}
          </Link>

          <Link
            to="/sign-in"
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
          >
            Sign In
          </Link>

          <Link
            to="/dashboard"
            className="rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-600 px-5 py-2.5 text-sm font-semibold text-black shadow-lg shadow-cyan-500/20 transition duration-300 hover:scale-[1.02] hover:shadow-cyan-400/40"
          >
            Launch Dashboard
          </Link>
        </div>

        {/* Mobile Button */}
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300 lg:hidden"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="border-t border-cyan-400/10 bg-black/95 px-5 py-5 shadow-lg shadow-cyan-500/10 backdrop-blur-xl lg:hidden">

          <nav className="space-y-1">

            <button
              type="button"
              onClick={() =>
                scrollToSection("ai-studio")
              }
              className="block w-full rounded-xl px-4 py-3 text-left text-sm text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
            >
              AI Studio
            </button>

            <button
              type="button"
              onClick={() =>
                scrollToSection("platforms")
              }
              className="block w-full rounded-xl px-4 py-3 text-left text-sm text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
            >
              Platforms
            </button>

            <button
              type="button"
              onClick={() =>
                scrollToSection("how-it-works")
              }
              className="block w-full rounded-xl px-4 py-3 text-left text-sm text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
            >
              How It Works
            </button>

            <button
              type="button"
              onClick={() =>
                scrollToSection("about")
              }
              className="block w-full rounded-xl px-4 py-3 text-left text-sm text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
            >
              About
            </button>

            <button
              type="button"
              onClick={() =>
                scrollToSection("contact")
              }
              className="block w-full rounded-xl px-4 py-3 text-left text-sm text-white transition hover:bg-cyan-400/10 hover:text-cyan-300"
            >
              Contact
            </button>

          </nav>

          <div className="mt-5 flex flex-col gap-3 border-t border-cyan-400/10 pt-5">

            {/* Mobile Notifications */}
            <Link
              to="/notifications"
              onClick={closeMobileMenu}
              className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-white transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300"
            >
              <span className="flex items-center gap-3">
                <span className="text-base">
                  🔔
                </span>

                Notifications
              </span>

              {unreadCount > 0 && (
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-cyan-500 px-1.5 text-[10px] font-bold text-black">
                  {unreadCount > 99
                    ? "99+"
                    : unreadCount}
                </span>
              )}
            </Link>

            <Link
              to="/sign-in"
              onClick={closeMobileMenu}
              className="rounded-xl border border-cyan-300/40 bg-black px-4 py-3 text-center text-sm font-medium text-white transition hover:border-cyan-400 hover:bg-cyan-400/10 hover:text-cyan-300"
            >
              Sign In
            </Link>

            <Link
              to="/dashboard"
              onClick={closeMobileMenu}
              className="rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-600 px-4 py-3 text-center text-sm font-semibold text-black shadow-lg shadow-cyan-500/20 transition duration-300 hover:scale-[1.01]"
            >
              Launch Dashboard
            </Link>

          </div>
        </div>
      )}
    </header>
  );
};

export default ThePostifyNavbar;
