
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ThePostifySidebar from "../components/ThePostifySidebar";

const ThePostifyDashboard = () => {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Authentication and protected posts API
  useEffect(() => {
    const isAuthenticated =
      localStorage.getItem("thePostifyAuthenticated") === "true";

    const token = localStorage.getItem("thePostifyToken");

    if (!isAuthenticated || !token) {
      localStorage.removeItem("thePostifyAuthenticated");
      window.location.replace("/sign-in");
      return;
    }

    let cancelled = false;

    const loadPosts = async () => {
      setIsLoading(true);
      setLoadError("");

      try {
        const response = await fetch(
          "http://localhost:5000/api/posts",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json().catch(() => ({}));

        if (response.status === 401) {
          localStorage.removeItem("thePostifyAuthenticated");
          localStorage.removeItem("thePostifyToken");
          window.location.replace("/sign-in");
          return;
        }

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load dashboard posts."
          );
        }

        const normalizedPosts = (data.posts || []).map((post) => {
          let platforms = post.platforms;

          if (typeof platforms === "string") {
            try {
              platforms = JSON.parse(platforms || "[]");
            } catch {
              platforms = [];
            }
          }

          return {
            ...post,
            platforms: Array.isArray(platforms) ? platforms : [],
          };
        });

        if (!cancelled) {
          setPosts(normalizedPosts);
        }
      } catch (error) {
        console.error("Dashboard posts error:", error);

        if (!cancelled) {
          setLoadError(
            error.message || "Unable to load dashboard posts."
          );
          setPosts([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadPosts();

    return () => {
      cancelled = true;
    };
  }, []);

  // Dashboard statistics
  const totalPosts = posts.length;

  const draftCount = posts.filter(
    (post) => post.status === "Draft"
  ).length;

  const scheduledCount = posts.filter(
    (post) => post.status === "Scheduled"
  ).length;

  const publishedCount = posts.filter(
    (post) => post.status === "Published"
  ).length;

  // Most recently created posts
  const recentPosts = useMemo(() => {
    return [...posts]
      .sort((a, b) => {
        const dateA = new Date(a.created_at || 0).getTime();
        const dateB = new Date(b.created_at || 0).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [posts]);

  // Upcoming scheduled posts
  const upcomingPosts = useMemo(() => {
    return posts
      .filter((post) => post.status === "Scheduled")
      .filter((post) => post.scheduled_at)
      .sort(
        (a, b) =>
          new Date(a.scheduled_at).getTime() -
          new Date(b.scheduled_at).getTime()
      )
      .slice(0, 4);
  }, [posts]);

  // Supported platforms
  const platformData = [
    { name: "LinkedIn", icon: "in" },
    { name: "Bluesky", icon: "🦋" },
    { name: "Telegram", icon: "➤" },
  ];

  const formatDate = (date) => {
    if (!date) return "Recently";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Recently";
    }

    return parsedDate.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatSchedule = (date) => {
    if (!date) return "No date";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "No date";
    }

    return parsedDate.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const getStatusStyle = (status) => {
    if (status === "Published") {
      return "bg-green-500/10 text-green-400";
    }

    if (status === "Scheduled") {
      return "bg-cyan-400/10 text-cyan-300";
    }

    return "bg-slate-500/10 text-slate-300";
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <ThePostifySidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:pl-[270px]">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-cyan-400/20 bg-black/90 px-4 py-4 backdrop-blur-xl sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] text-cyan-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 hover:text-cyan-200 lg:hidden"
                aria-label="Open navigation"
              >
                ☰
              </button>

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                  Workspace
                </p>

                <h1 className="truncate text-lg font-bold text-white sm:text-xl">
                  Dashboard
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                to="/notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] text-cyan-300 transition hover:border-cyan-400/40 hover:bg-cyan-400/10"
                title="Notifications"
              >
                !
              </Link>

              <Link
                to="/analytics"
                className="hidden rounded-xl border border-cyan-400/20 bg-cyan-400/[0.04] px-4 py-2.5 text-sm font-medium text-cyan-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/10 sm:block"
              >
                Analytics
              </Link>

              <Link
                to="/create-post"
                className="rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-600 px-3 py-2.5 text-xs font-semibold text-black shadow-lg shadow-cyan-900/20 transition duration-300 hover:scale-[1.02] sm:px-4 sm:text-sm"
              >
                + Create Post
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
          {isLoading && (
            <p className="mb-4 text-sm text-cyan-300">
              Loading dashboard posts...
            </p>
          )}

          {loadError && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
            >
              {loadError}
            </div>
          )}

          {/* Welcome */}
          <section className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-cyan-400/[0.08] via-white/[0.03] to-cyan-900/[0.08] p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-20 -top-20 h-52 w-52 rounded-full bg-cyan-400/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 left-1/3 h-52 w-52 rounded-full bg-cyan-600/10 blur-3xl" />

            <div className="relative">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-400">
                    Welcome back
                  </p>

                  <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
                    Your Content Dashboard
                  </h2>

                  <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-400 sm:text-base">
                    Create, manage and schedule your social
                    media content from one central workspace.
                  </p>
                </div>

                <div className="w-fit rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.06] px-5 py-4">
                  <p className="text-xs text-slate-400">
                    Total Content
                  </p>

                  <p className="mt-1 text-3xl font-bold text-cyan-300">
                    {totalPosts}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/create-post"
                  className="rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-600 px-5 py-3 text-sm font-semibold text-black shadow-lg shadow-cyan-900/20 transition duration-300 hover:scale-[1.01] hover:shadow-cyan-900/40"
                >
                  Create New Post
                </Link>

                <Link
                  to="/content-library"
                  className="rounded-xl border border-cyan-400/20 bg-black/30 px-5 py-3 text-sm font-medium text-cyan-100 transition hover:border-cyan-400/40 hover:bg-cyan-400/[0.06]"
                >
                  Open Content Library
                </Link>

                <Link
                  to="/schedule"
                  className="rounded-xl border border-cyan-400/20 bg-black/30 px-5 py-3 text-sm font-medium text-cyan-100 transition hover:border-cyan-400/40 hover:bg-cyan-400/[0.06]"
                >
                  View Schedule
                </Link>
              </div>
            </div>
          </section>

          {/* Statistics */}
          <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Link
              to="/content-library"
              className="group rounded-2xl border border-cyan-400/15 bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-cyan-400/[0.04] hover:shadow-lg hover:shadow-cyan-950/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-400">Total Posts</p>
                  <h2 className="mt-3 text-3xl font-bold text-white">
                    {totalPosts}
                  </h2>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-xl text-cyan-300">
                  ✦
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500 transition group-hover:text-cyan-300">
                View all content →
              </p>
            </Link>

            <Link
              to="/content-library"
              className="group rounded-2xl border border-cyan-400/15 bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-cyan-400/[0.04] hover:shadow-lg hover:shadow-cyan-950/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-400">Drafts</p>
                  <h2 className="mt-3 text-3xl font-bold text-white">
                    {draftCount}
                  </h2>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-xl text-cyan-300">
                  ✎
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500 transition group-hover:text-cyan-300">
                Work in progress →
              </p>
            </Link>

            <Link
              to="/schedule"
              className="group rounded-2xl border border-cyan-400/15 bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-cyan-400/[0.04] hover:shadow-lg hover:shadow-cyan-950/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-400">Scheduled</p>
                  <h2 className="mt-3 text-3xl font-bold text-white">
                    {scheduledCount}
                  </h2>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-xl text-cyan-300">
                  ◷
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500 transition group-hover:text-cyan-300">
                View schedule →
              </p>
            </Link>

            <Link
              to="/content-library"
              className="group rounded-2xl border border-cyan-400/15 bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-cyan-400/[0.04] hover:shadow-lg hover:shadow-cyan-950/10"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-400">Published</p>
                  <h2 className="mt-3 text-3xl font-bold text-white">
                    {publishedCount}
                  </h2>
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-500/10 text-xl text-green-400">
                  ✓
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500 transition group-hover:text-cyan-300">
                Published content →
              </p>
            </Link>
          </section>

          {/* Recent Content and Upcoming Schedule */}
          <section className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
            <div className="rounded-3xl border border-cyan-400/15 bg-white/[0.03] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                    Content Overview
                  </p>

                  <h2 className="mt-2 text-xl font-semibold text-white">
                    Recent Content
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Your latest posts and drafts
                  </p>
                </div>

                <Link
                  to="/content-library"
                  className="shrink-0 text-xs font-medium text-cyan-300 transition hover:text-cyan-200"
                >
                  View all
                </Link>
              </div>

              <div className="mt-5 space-y-3">
                {isLoading ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    Loading content...
                  </p>
                ) : recentPosts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-cyan-400/20 bg-black/20 px-6 py-14 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-400/10 text-xl text-cyan-300">
                      ✨
                    </div>

                    <h3 className="mt-4 text-base font-semibold text-white">
                      {loadError ? "Content unavailable" : "No content yet"}
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500">
                      {loadError
                        ? "Check your backend connection and try again."
                        : "Create your first post and it will appear here."}
                    </p>

                    {!loadError && (
                      <Link
                        to="/create-post"
                        className="mt-5 inline-block rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-black transition hover:scale-[1.02]"
                      >
                        Create First Post
                      </Link>
                    )}
                  </div>
                ) : (
                  recentPosts.map((post) => (
                    <div
                      key={post.id}
                      className="rounded-2xl border border-cyan-400/10 bg-black/30 p-4 transition duration-300 hover:border-cyan-400/25 hover:bg-cyan-400/[0.02]"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-xs text-slate-500">
                              {formatDate(post.created_at)}
                            </p>

                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-medium ${getStatusStyle(
                                post.status
                              )}`}
                            >
                              {post.status || "Draft"}
                            </span>
                          </div>

                          <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-300">
                            {post.content || "No content"}
                          </p>

                          <div className="mt-3 flex flex-wrap gap-2">
                            {post.platforms.map((platform) => (
                              <span
                                key={platform}
                                className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200"
                              >
                                {platform}
                              </span>
                            ))}
                          </div>
                        </div>

                        <Link
                          to={`/create-post?edit=${post.id}`}
                          className="w-fit shrink-0 rounded-lg border border-cyan-400/20 bg-cyan-400/[0.04] px-3 py-2 text-xs font-medium text-cyan-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/10"
                        >
                          Edit
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Upcoming Posts */}
            <div className="rounded-3xl border border-cyan-400/15 bg-white/[0.03] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                    Planning
                  </p>

                  <h2 className="mt-2 text-xl font-semibold text-white">
                    Upcoming
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Your next scheduled content
                  </p>
                </div>

                <Link
                  to="/schedule"
                  className="shrink-0 text-xs font-medium text-cyan-300 transition hover:text-cyan-200"
                >
                  Schedule
                </Link>
              </div>

              <div className="mt-5 space-y-3">
                {isLoading ? (
                  <p className="py-8 text-center text-sm text-slate-500">
                    Loading schedule...
                  </p>
                ) : upcomingPosts.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-cyan-400/20 bg-black/20 px-5 py-12 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-400/10 text-lg text-cyan-300">
                      ◷
                    </div>

                    <h3 className="mt-4 text-sm font-semibold text-white">
                      {loadError ? "Schedule unavailable" : "Nothing scheduled"}
                    </h3>

                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      {loadError
                        ? "Check your backend connection."
                        : "Schedule your next post to see it here."}
                    </p>

                    {!loadError && (
                      <Link
                        to="/create-post"
                        className="mt-5 inline-block text-xs font-medium text-cyan-300 transition hover:text-cyan-200"
                      >
                        Schedule a post →
                      </Link>
                    )}
                  </div>
                ) : (
                  upcomingPosts.map((post) => (
                    <Link
                      key={post.id}
                      to={`/create-post?edit=${post.id}`}
                      className="block rounded-2xl border border-cyan-400/10 bg-black/30 p-4 transition duration-300 hover:border-cyan-400/30 hover:bg-cyan-400/[0.03]"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-xs font-medium text-cyan-300">
                          {formatSchedule(post.scheduled_at)}
                        </span>

                        <span className="text-xs text-slate-500">
                          Edit →
                        </span>
                      </div>

                      <p className="mt-3 line-clamp-3 text-xs leading-5 text-slate-400">
                        {post.content || "No content"}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {post.platforms.map((platform) => (
                          <span
                            key={platform}
                            className="rounded-full bg-cyan-400/10 px-2 py-1 text-[10px] text-cyan-200"
                          >
                            {platform}
                          </span>
                        ))}
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </section>

          {/* Quick Actions */}
          <section className="mt-6 rounded-3xl border border-cyan-400/15 bg-white/[0.03] p-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Quick Actions
              </p>

              <h2 className="mt-2 text-xl font-semibold text-white">
                Manage your workflow
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Jump directly into your workspace tools.
              </p>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <Link
                to="/create-post"
                className="group rounded-2xl border border-cyan-400/15 bg-black/20 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/[0.04]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-lg text-cyan-300">
                  +
                </div>

                <h3 className="mt-4 text-sm font-semibold text-white">
                  Create Post
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Start creating content.
                </p>
              </Link>

              <Link
                to="/content-library"
                className="group rounded-2xl border border-cyan-400/15 bg-black/20 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/[0.04]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-lg text-cyan-300">
                  ✦
                </div>

                <h3 className="mt-4 text-sm font-semibold text-white">
                  Content Library
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Manage your content.
                </p>
              </Link>

              <Link
                to="/schedule"
                className="group rounded-2xl border border-cyan-400/15 bg-black/20 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/[0.04]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-lg text-cyan-300">
                  ◷
                </div>

                <h3 className="mt-4 text-sm font-semibold text-white">
                  Schedule
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Plan upcoming posts.
                </p>
              </Link>

              <Link
                to="/platforms"
                className="group rounded-2xl border border-cyan-400/15 bg-black/20 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/[0.04]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-lg text-cyan-300">
                  ◎
                </div>

                <h3 className="mt-4 text-sm font-semibold text-white">
                  Platforms
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Manage social platforms.
                </p>
              </Link>

              <Link
                to="/notifications"
                className="group rounded-2xl border border-cyan-400/15 bg-black/20 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/[0.04]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-lg text-cyan-300">
                  !
                </div>

                <h3 className="mt-4 text-sm font-semibold text-white">
                  Notifications
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Check workspace updates.
                </p>
              </Link>

              <Link
                to="/analytics"
                className="group rounded-2xl border border-cyan-400/15 bg-black/20 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/[0.04]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-lg text-cyan-300">
                  ◒
                </div>

                <h3 className="mt-4 text-sm font-semibold text-white">
                  Analytics
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  View content insights.
                </p>
              </Link>

              <Link
                to="/settings"
                className="group rounded-2xl border border-cyan-400/15 bg-black/20 p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40 hover:bg-cyan-400/[0.04]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-lg text-cyan-300">
                  ⚙
                </div>

                <h3 className="mt-4 text-sm font-semibold text-white">
                  Settings
                </h3>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Manage your workspace.
                </p>
              </Link>
            </div>
          </section>

          {/* Platform Overview */}
          <section className="mt-6 rounded-3xl border border-cyan-400/15 bg-white/[0.03] p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                  Platform Overview
                </p>

                <h2 className="mt-2 text-xl font-semibold text-white">
                  Your publishing ecosystem
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Content distribution across your three supported platforms.
                </p>
              </div>

              <Link
                to="/platforms"
                className="text-xs font-medium text-cyan-300 transition hover:text-cyan-200"
              >
                Manage platforms →
              </Link>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {platformData.map((platform) => {
                const platformPostCount = posts.filter((post) =>
                  post.platforms.includes(platform.name)
                ).length;

                return (
                  <Link
                    key={platform.name}
                    to="/platforms"
                    className="group flex items-center gap-3 rounded-2xl border border-cyan-400/10 bg-black/20 p-4 transition duration-300 hover:border-cyan-400/30 hover:bg-cyan-400/[0.03]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-sm font-bold text-cyan-300">
                      {platform.icon}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white">
                        {platform.name}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {platformPostCount}{" "}
                        {platformPostCount === 1 ? "post" : "posts"}
                      </p>
                    </div>

                    <span className="text-slate-600 transition group-hover:text-cyan-300">
                      →
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Bottom CTA */}
          <section className="relative mt-6 overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-r from-cyan-400/[0.06] to-cyan-900/[0.08] p-6 sm:p-8">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />

            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                  Ready to create?
                </p>

                <h2 className="mt-2 text-2xl font-bold text-white">
                  Turn your next idea into content.
                </h2>

                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-400">
                  Use the AI Content Studio to create, customize and schedule
                  your next post.
                </p>
              </div>

              <Link
                to="/create-post"
                className="w-fit shrink-0 rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-600 px-6 py-3 text-sm font-semibold text-black shadow-lg shadow-cyan-900/20 transition duration-300 hover:scale-[1.02]"
              >
                Start Creating
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default ThePostifyDashboard;
