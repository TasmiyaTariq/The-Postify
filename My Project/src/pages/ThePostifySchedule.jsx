
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ThePostifyPageHeader from "../components/ThePostifyPageHeader";

const API_URL = "http://localhost:5000/api/posts";

// Attach the saved JWT to every protected posts API request.
const getAuthHeaders = () => {
  const token = localStorage.getItem("thePostifyToken");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token || ""}`,
  };
};

// Clear invalid authentication and return the user to sign in.
const redirectToSignIn = () => {
  localStorage.removeItem("thePostifyToken");
  localStorage.removeItem("thePostifyAuthenticated");
  localStorage.removeItem("thePostifyProfile");
  window.location.replace("/sign-in");
};

// Safely convert platforms from SQLite JSON into an array.
const parsePlatforms = (platforms) => {
  if (Array.isArray(platforms)) return platforms;

  if (typeof platforms === "string") {
    try {
      const parsed = JSON.parse(platforms);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return platforms.trim() ? [platforms] : [];
    }
  }

  return [];
};

// Normalize a post received from the backend.
const normalizePost = (post) => ({
  ...post,
  platforms: parsePlatforms(post.platforms),
  scheduled_at: post.scheduled_at || post.scheduledAt || null,
  media_name: post.media_name || post.mediaName || null,
});

const ThePostifySchedule = () => {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");

  // LOAD POSTS FROM BACKEND
  useEffect(() => {
    const token = localStorage.getItem("thePostifyToken");
    const isAuthenticated =
      localStorage.getItem("thePostifyAuthenticated") === "true";

    if (!isAuthenticated || !token) {
      redirectToSignIn();
      return;
    }

    const controller = new AbortController();

    const loadPosts = async () => {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(API_URL, {
          method: "GET",
          headers: getAuthHeaders(),
          signal: controller.signal,
        });

        const data = await response.json().catch(() => ({}));

        if (response.status === 401) {
          redirectToSignIn();
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Failed to load scheduled posts.");
        }

        // Supports either an array response or { posts: [...] }.
        const receivedPosts = Array.isArray(data)
          ? data
          : Array.isArray(data.posts)
            ? data.posts
            : null;

        if (!receivedPosts) {
          throw new Error("Unexpected response from the posts API.");
        }

        setPosts(receivedPosts.map(normalizePost));
      } catch (err) {
        if (err.name === "AbortError") return;

        console.error("Schedule posts error:", err);
        setError(err.message || "Unable to load posts. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadPosts();

    return () => controller.abort();
  }, []);

  // FILTER AND SORT SCHEDULED POSTS
  const scheduledPosts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return posts
      .filter((post) => post.status === "Scheduled")
      .filter((post) =>
        (post.content || "").toLowerCase().includes(query)
      )
      .sort((a, b) => {
        if (!a.scheduled_at) return 1;
        if (!b.scheduled_at) return -1;

        return (
          new Date(a.scheduled_at).getTime() -
          new Date(b.scheduled_at).getTime()
        );
      });
  }, [posts, search]);

  // DASHBOARD STATS
  const totalScheduled = posts.filter(
    (post) => post.status === "Scheduled"
  ).length;

  const scheduledPlatforms = new Set(
    posts
      .filter((post) => post.status === "Scheduled")
      .flatMap((post) => post.platforms)
  ).size;

  const upcomingToday = posts.filter((post) => {
    if (post.status !== "Scheduled" || !post.scheduled_at) {
      return false;
    }

    const scheduledDate = new Date(post.scheduled_at);

    if (Number.isNaN(scheduledDate.getTime())) {
      return false;
    }

    return (
      scheduledDate.getFullYear() === new Date().getFullYear() &&
      scheduledDate.getMonth() === new Date().getMonth() &&
      scheduledDate.getDate() === new Date().getDate()
    );
  }).length;

  // DELETE A POST FROM THE BACKEND
  const confirmDeletePost = async () => {
    if (deleteId === null || isDeleting) return;

    setIsDeleting(true);
    setDeleteError("");

    try {
      const response = await fetch(`${API_URL}/${deleteId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        redirectToSignIn();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete scheduled post.");
      }

      setPosts((currentPosts) =>
        currentPosts.filter((post) => post.id !== deleteId)
      );

      setDeleteId(null);
    } catch (err) {
      console.error("Delete scheduled post error:", err);
      setDeleteError(
        err.message || "Failed to delete the post. Please try again."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // FORMAT SCHEDULE DATE
  const formatSchedule = (date) => {
    if (!date) return "Date not selected";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid date";
    }

    return parsedDate.toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <ThePostifyPageHeader
        eyebrow="Publishing Workspace"
        title="Schedule"
        description="Plan and manage your upcoming social media content from one central workspace."
        actionText="+ Create Post"
        actionLink="/create-post"
        secondaryText="Dashboard"
        secondaryLink="/dashboard"
      />

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* STATS */}
        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-500/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Scheduled Posts</p>
                <h2 className="mt-3 text-3xl font-bold text-white">
                  {totalScheduled}
                </h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                ◷
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-600">Upcoming content</p>
          </div>

          <div className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-500/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Scheduled Today</p>
                <h2 className="mt-3 text-3xl font-bold text-cyan-400">
                  {upcomingToday}
                </h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                ✦
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-600">
              Posts planned for today
            </p>
          </div>

          <div className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-500/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">Platforms</p>
                <h2 className="mt-3 text-3xl font-bold text-cyan-400">
                  {scheduledPlatforms}
                </h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                ◎
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-600">
              Platforms in schedule
            </p>
          </div>
        </section>

        {/* SEARCH */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
              ⌕
            </span>
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search scheduled posts..."
              aria-label="Search scheduled posts"
              className="w-full rounded-xl border border-white/10 bg-black/40 py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20"
            />
          </div>
        </section>

        {/* RESULTS HEADER */}
        <section className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Upcoming Posts
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {scheduledPosts.length}{" "}
              {scheduledPosts.length === 1
                ? "scheduled post"
                : "scheduled posts"}
            </p>
          </div>

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="w-fit text-xs font-medium text-cyan-400 transition hover:text-cyan-300"
            >
              Clear search
            </button>
          )}
        </section>

        {/* LOADING, ERROR, EMPTY STATE AND POSTS */}
        <section className="mt-5">
          {isLoading ? (
            <div className="rounded-3xl border border-white/10 bg-white/[0.02] px-6 py-16 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-white/10 border-t-cyan-500" />
              <p className="mt-4 text-sm text-slate-400">
                Loading scheduled posts...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-6 text-center">
              <h3 className="font-semibold text-red-400">
                Could not load scheduled posts
              </h3>
              <p className="mt-2 text-sm text-slate-400">{error}</p>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-4 rounded-xl border border-white/10 px-4 py-2 text-sm text-white transition hover:bg-white/[0.06]"
              >
                Try Again
              </button>
            </div>
          ) : scheduledPosts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/10 to-cyan-300/10 text-2xl">
                ◷
              </div>

              <h2 className="mt-5 text-xl font-semibold text-white">
                {search ? "No scheduled posts found" : "No scheduled posts"}
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {search
                  ? "Try a different search term."
                  : "Your scheduled content will appear here once you schedule a post."}
              </p>

              {!search ? (
                <Link
                  to="/create-post"
                  className="mt-6 inline-block rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-300 px-5 py-2.5 text-sm font-semibold text-black shadow-lg shadow-cyan-900/20 transition hover:scale-[1.02]"
                >
                  Schedule Your First Post
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-6 rounded-xl border border-white/10 bg-white/[0.03] px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {scheduledPosts.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-500/20 hover:bg-white/[0.04] hover:shadow-lg hover:shadow-cyan-900/10"
                >
                  {/* TOP */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium text-cyan-400">
                        Scheduled for
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {formatSchedule(post.scheduled_at)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-400">
                      Scheduled
                    </span>
                  </div>

                  {/* PLATFORMS */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {post.platforms.map((platform, index) => (
                      <span
                        key={`${platform}-${index}`}
                        className="rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300"
                      >
                        {platform}
                      </span>
                    ))}
                    {post.platforms.length === 0 && (
                      <span className="text-xs text-slate-500">
                        No platforms selected
                      </span>
                    )}
                  </div>

                  {/* CONTENT */}
                  <div className="mt-5 rounded-2xl border border-white/5 bg-black/30 p-4">
                    <p className="whitespace-pre-line break-words text-sm leading-7 text-slate-300">
                      {post.content || "No post content"}
                    </p>
                  </div>

                  {/* MEDIA */}
                  {post.media_name && (
                    <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2.5">
                      <span className="text-sm">📎</span>
                      <p className="truncate text-xs text-slate-500">
                        {post.media_name}
                      </p>
                    </div>
                  )}

                  {/* ACTIONS */}
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/5 pt-4">
                    <Link
                      to={`/create-post?edit=${post.id}`}
                      className="rounded-lg border border-cyan-500/20 bg-cyan-500/10 px-3 py-2 text-xs font-medium text-cyan-400 transition hover:bg-cyan-500/20 hover:text-cyan-300"
                    >
                      ✏️ Edit
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError("");
                        setDeleteId(post.id);
                      }}
                      className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* DELETE CONFIRMATION MODAL */}
      {deleteId !== null && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-5 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isDeleting) {
              setDeleteId(null);
              setDeleteError("");
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-post-title"
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0b0b0b] p-6 shadow-2xl shadow-black/50"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-xl text-red-400">
              !
            </div>

            <h2
              id="delete-post-title"
              className="mt-5 text-xl font-semibold text-white"
            >
              Delete scheduled post?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              This will permanently remove this scheduled post from your
              workspace.
            </p>

            {deleteError && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3 text-sm text-red-400"
              >
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => {
                  setDeleteId(null);
                  setDeleteError("");
                }}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeletePost}
                className="rounded-xl bg-red-500/10 px-5 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Delete Post"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThePostifySchedule;
