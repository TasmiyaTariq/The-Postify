
import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ThePostifyPageHeader from "../components/ThePostifyPageHeader";

const API_URL = "http://localhost:5000/api/posts";

const getAuthHeaders = () => {
  const token = localStorage.getItem("thePostifyToken");

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token || ""}`,
  };
};

const ThePostifyContentLibrary = () => {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [platformFilter, setPlatformFilter] = useState("All");
  const [deleteId, setDeleteId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  const supportedPlatforms = ["LinkedIn", "Bluesky", "Telegram"];

  useEffect(() => {
    const token = localStorage.getItem("thePostifyToken");
    const isAuthenticated =
      localStorage.getItem("thePostifyAuthenticated") === "true";

    if (!isAuthenticated || !token) {
      navigate("/sign-in", { replace: true });
      return;
    }

    const fetchPosts = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await fetch(API_URL, {
          headers: getAuthHeaders(),
        });

        const data = await response.json();

        if (response.status === 401) {
          localStorage.removeItem("thePostifyToken");
          localStorage.removeItem("thePostifyAuthenticated");
          localStorage.removeItem("thePostifyProfile");
          navigate("/sign-in", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch posts.");
        }

        const receivedPosts = Array.isArray(data)
          ? data
          : Array.isArray(data.posts)
            ? data.posts
            : [];

        const normalizedPosts = receivedPosts.map((post) => {
          let platforms = post.platforms;

          if (typeof platforms === "string") {
            try {
              platforms = JSON.parse(platforms);
            } catch {
              platforms = [];
            }
          }

          return {
            ...post,
            platforms: Array.isArray(platforms) ? platforms : [],
            scheduled_at: post.scheduled_at || post.scheduledAt || null,
            media_name: post.media_name || post.mediaName || null,
          };
        });

        setPosts(normalizedPosts);
      } catch (error) {
        console.error("Fetch posts error:", error);
        setError(error.message || "Unable to load posts. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, [navigate]);

  const confirmDeletePost = async () => {
    if (deleteId === null || isDeleting) return;

    const token = localStorage.getItem("thePostifyToken");

    if (!token) {
      setError("Your session has expired. Please log in again.");
      navigate("/sign-in", { replace: true });
      return;
    }

    setIsDeleting(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/${deleteId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("thePostifyToken");
        localStorage.removeItem("thePostifyAuthenticated");
        localStorage.removeItem("thePostifyProfile");
        navigate("/sign-in", { replace: true });
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete post.");
      }

      setPosts((currentPosts) =>
        currentPosts.filter(
          (post) => String(post.id) !== String(deleteId)
        )
      );

      setDeleteId(null);
    } catch (error) {
      console.error("Delete post error:", error);
      setError(error.message || "Unable to delete post. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredPosts = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return posts.filter((post) => {
      const contentText = post.content || "";

      const matchesSearch = contentText
        .toLowerCase()
        .includes(searchTerm);

      const matchesStatus =
        filter === "All" || post.status === filter;

      const matchesPlatform =
        platformFilter === "All" ||
        (post.platforms || []).includes(platformFilter);

      return matchesSearch && matchesStatus && matchesPlatform;
    });
  }, [posts, search, filter, platformFilter]);

  const draftCount = posts.filter(
    (post) => post.status === "Draft"
  ).length;

  const scheduledCount = posts.filter(
    (post) => post.status === "Scheduled"
  ).length;

  const publishedCount = posts.filter(
    (post) => post.status === "Published"
  ).length;

  const clearFilters = () => {
    setSearch("");
    setFilter("All");
    setPlatformFilter("All");
  };

  const hasActiveFilters =
    Boolean(search) || filter !== "All" || platformFilter !== "All";

  const getStatusStyle = (status) => {
    if (status === "Published") {
      return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";
    }

    if (status === "Scheduled") {
      return "border-cyan-400/15 bg-cyan-400/[0.06] text-cyan-200";
    }

    return "border-white/10 bg-white/[0.04] text-slate-400";
  };

  const getPlatformStyle = (platform) => {
    if (platform === "LinkedIn") {
      return "border-[#0A66C2]/30 bg-[#0A66C2]/10 text-[#70B7FF]";
    }

    if (platform === "Bluesky") {
      return "border-[#1685FE]/30 bg-[#1685FE]/10 text-[#70B7FF]";
    }

    if (platform === "Telegram") {
      return "border-[#229ED9]/30 bg-[#229ED9]/10 text-[#70C8F0]";
    }

    return "border-cyan-400/20 bg-cyan-400/10 text-cyan-300";
  };

  return (
    <div className="min-h-screen bg-[#070D14] text-white">
      <ThePostifyPageHeader
        eyebrow="Workspace"
        title="Content Library"
        description="Manage, search and organize all your social media content from one central workspace."
        actionText="+ Create Post"
        actionLink="/create-post"
        secondaryText="Dashboard"
        secondaryLink="/dashboard"
      />

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-6 lg:px-8">

        {/* ERROR MESSAGE */}
        {error && (
          <div
            role="alert"
            className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-400/20 bg-red-400/[0.05] px-4 py-3"
          >
            <p className="text-sm text-red-300">{error}</p>

            {error.toLowerCase().includes("session") && (
              <button
                type="button"
                onClick={() => navigate("/sign-in")}
                className="text-sm font-medium text-red-300 underline underline-offset-4"
              >
                Sign in again
              </button>
            )}
          </div>
        )}

        {/* PAGE INTRO */}
        <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-400/80">
              Your workspace
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              All your content, <span className="text-cyan-300">one place.</span>
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
              Keep track of your drafts, scheduled posts and published content.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-2 w-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]" />
            Content workspace
          </div>
        </div>

        {/* STATISTICS */}
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Posts",
              value: posts.length,
              icon: "✦",
              description: "All your content",
            },
            {
              label: "Drafts",
              value: draftCount,
              icon: "✎",
              description: "Work in progress",
            },
            {
              label: "Scheduled",
              value: scheduledCount,
              icon: "◷",
              description: "Upcoming content",
            },
            {
              label: "Published",
              value: publishedCount,
              icon: "✓",
              description: "Published content",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="group rounded-2xl border border-white/[0.07] bg-[#0B1520] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/25 hover:bg-[#0D1B27] hover:shadow-lg hover:shadow-cyan-950/20"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-400">
                    {stat.label}
                  </p>
                  <h3 className="mt-3 text-3xl font-bold tracking-tight text-white">
                    {stat.value}
                  </h3>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/15 bg-cyan-400/[0.07] text-lg text-cyan-300 transition group-hover:border-cyan-400/30 group-hover:bg-cyan-400/10">
                  {stat.icon}
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-500">
                {stat.description}
              </p>
            </div>
          ))}
        </div>

        {/* SEARCH AND FILTERS */}
        <div className="mt-7 rounded-2xl border border-white/[0.07] bg-[#0B1520] p-5 sm:p-6">
          <div className="flex flex-col gap-6">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <label
                  htmlFor="content-search"
                  className="text-sm font-medium text-slate-300"
                >
                  Search content
                </label>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs font-medium text-cyan-300 transition hover:text-cyan-200"
                  >
                    Clear all filters
                  </button>
                )}
              </div>

              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-500">
                  ⌕
                </span>

                <input
                  id="content-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search your posts..."
                  className="w-full rounded-xl border border-white/10 bg-[#070D14] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/10"
                />
              </div>
            </div>

            {/* STATUS FILTER */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Filter by status
              </p>

              <div className="flex flex-wrap gap-2">
                {["All", "Draft", "Scheduled", "Published"].map((item) => {
                  const isActive = filter === item;

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setFilter(item)}
                      aria-pressed={isActive}
                      className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition duration-200 ${
                        isActive
                          ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-200 shadow-sm shadow-cyan-950/20"
                          : "border-white/[0.08] bg-[#070D14] text-slate-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PLATFORM FILTER */}
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                Filter by platform
              </p>

              <div className="flex flex-wrap gap-2">
                {["All", ...supportedPlatforms].map((platform) => {
                  const isActive = platformFilter === platform;

                  return (
                    <button
                      key={platform}
                      type="button"
                      onClick={() => setPlatformFilter(platform)}
                      aria-pressed={isActive}
                      className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition duration-200 ${
                        isActive
                          ? "border-cyan-400/30 bg-cyan-400/10 text-cyan-200"
                          : "border-white/[0.08] bg-[#070D14] text-slate-400 hover:border-cyan-400/20 hover:text-white"
                      }`}
                    >
                      {platform !== "All" && (
                        <span
                          className={`mr-2 inline-block h-2 w-2 rounded-full ${
                            platform === "LinkedIn"
                              ? "bg-[#0A66C2]"
                              : platform === "Bluesky"
                                ? "bg-[#1685FE]"
                                : "bg-[#229ED9]"
                          }`}
                        />
                      )}
                      {platform}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* RESULTS HEADER */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Your Content
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing{" "}
              <span className="font-semibold text-cyan-300">
                {filteredPosts.length}
              </span>{" "}
              {filteredPosts.length === 1 ? "post" : "posts"}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            {posts.length} total saved posts
          </div>
        </div>

        {/* POSTS */}
        <section className="mt-5">
          {isLoading ? (
            <div className="rounded-3xl border border-white/[0.07] bg-[#0B1520] px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.07] text-2xl text-cyan-300">
                <span className="animate-spin">◌</span>
              </div>

              <h2 className="mt-5 text-xl font-semibold text-white">
                Loading your content...
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Connecting to your Postify workspace.
              </p>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/10 bg-[#0B1520]/70 px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.07] text-2xl text-cyan-300">
                ✦
              </div>

              <h2 className="mt-5 text-xl font-semibold text-white">
                {posts.length === 0 ? "No posts yet" : "No posts found"}
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                {posts.length === 0
                  ? "Your created content will appear here. Start by creating your first social media post."
                  : "Try changing your search, status or platform filter to find the content you are looking for."}
              </p>

              {posts.length === 0 ? (
                <Link
                  to="/create-post"
                  className="mt-6 inline-flex items-center justify-center rounded-xl bg-cyan-400 px-5 py-3 text-sm font-semibold text-[#061018] shadow-lg shadow-cyan-950/20 transition duration-300 hover:-translate-y-0.5 hover:bg-cyan-300"
                >
                  + Create Your First Post
                </Link>
              ) : hasActiveFilters ? (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.06] px-5 py-2.5 text-sm font-medium text-cyan-200 transition hover:bg-cyan-400/10"
                >
                  Clear Filters
                </button>
              ) : null}
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {filteredPosts.map((post) => (
                <article
                  key={post.id}
                  className="group flex flex-col rounded-2xl border border-white/[0.07] bg-[#0B1520] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/20 hover:bg-[#0D1B27] hover:shadow-xl hover:shadow-cyan-950/15 sm:p-6"
                >
                  {/* POST HEADER */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        {post.created_at
                          ? new Date(post.created_at).toLocaleDateString()
                          : "Recently created"}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {(post.platforms || []).map((platform) => (
                          <span
                            key={platform}
                            className={`rounded-full border px-3 py-1 text-xs font-medium ${getPlatformStyle(platform)}`}
                          >
                            {platform}
                          </span>
                        ))}
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${getStatusStyle(post.status)}`}
                    >
                      {post.status || "Draft"}
                    </span>
                  </div>

                  {/* POST CONTENT */}
                  <div className="mt-5 flex-1 rounded-2xl border border-white/[0.06] bg-[#070D14]/80 p-4">
                    <p className="whitespace-pre-line break-words text-sm leading-7 text-slate-300">
                      {post.content || "No content available."}
                    </p>
                  </div>

                  {/* SCHEDULE */}
                  {post.status === "Scheduled" && post.scheduled_at && (
                    <div className="mt-4 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-cyan-300">◷</span>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                          Scheduled for
                        </p>
                      </div>

                      <p className="mt-1.5 text-sm font-medium text-cyan-200">
                        {new Date(post.scheduled_at).toLocaleString([], {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </p>
                    </div>
                  )}

                  {/* MEDIA */}
                  {post.media_name && (
                    <div className="mt-4 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/[0.08] text-cyan-300">
                        📎
                      </span>

                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">
                          Attached media
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-400">
                          {post.media_name}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* FOOTER ACTIONS */}
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
                    <Link
                      to={`/create-post?edit=${post.id}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/20 bg-cyan-400/[0.07] px-4 py-2.5 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/40 hover:bg-cyan-400/15 hover:text-cyan-100"
                    >
                      <span>✎</span>
                      Edit Post
                    </Link>

                    <button
                      type="button"
                      onClick={() => setDeleteId(post.id)}
                      className="rounded-xl px-4 py-2.5 text-xs font-medium text-slate-500 transition hover:bg-red-400/[0.07] hover:text-red-300"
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
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-5 backdrop-blur-md"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isDeleting) {
              setDeleteId(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-post-title"
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0B1520] p-6 shadow-2xl shadow-black/60 sm:p-7"
          >
            <div className="flex h-13 w-13 items-center justify-center rounded-2xl border border-red-400/15 bg-red-400/[0.08] text-xl text-red-300">
              !
            </div>

            <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-red-300/70">
              Delete confirmation
            </p>

            <h2
              id="delete-post-title"
              className="mt-2 text-xl font-semibold text-white"
            >
              Delete this post?
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-400">
              This action will permanently remove the post from your Content
              Library. This cannot be undone.
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteId(null)}
                disabled={isDeleting}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-5 py-3 text-sm font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmDeletePost}
                disabled={isDeleting}
                className="rounded-xl border border-red-400/20 bg-red-400/10 px-5 py-3 text-sm font-semibold text-red-300 transition hover:bg-red-400/15 disabled:cursor-not-allowed disabled:opacity-50"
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

export default ThePostifyContentLibrary;
