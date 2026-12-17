
import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ThePostifyPageHeader from "../components/ThePostifyPageHeader";
import ThePostifyPlatformIcon from "../components/ThePostifyPlatformIcon";

const ThePostifyAnalytics = () => {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // =========================
  // LOAD POSTS FROM BACKEND
  // =========================
  useEffect(() => {
    const loadPosts = async () => {
      try {
        setIsLoading(true);
        setError("");

        const token = localStorage.getItem("thePostifyToken");

        const response = await fetch(
          "http://localhost:5000/api/posts",
          {
            headers: token
              ? {
                  Authorization: `Bearer ${token}`,
                }
              : {},
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load posts"
          );
        }

        setPosts(data.posts || []);
      } catch (error) {
        console.error("Analytics load error:", error);

        setError(
          error.message || "Unable to load analytics data."
        );

        setPosts([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadPosts();
  }, []);

  // =========================
  // STATS
  // =========================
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

  // =========================
  // UNIQUE PLATFORMS
  // =========================
  const totalPlatformsUsed = useMemo(() => {
    return new Set(
      posts.flatMap((post) => post.platforms || [])
    ).size;
  }, [posts]);

  // =========================
  // PLATFORM DATA
  // =========================
  const platformData = useMemo(() => {
    const platformNames = [
      "LinkedIn",
      "Bluesky",
      "Telegram",
    ];

    return platformNames.map((platform) => {
      const count = posts.filter((post) =>
        post.platforms?.includes(platform)
      ).length;

      return {
        name: platform,
        count,
      };
    });
  }, [posts]);

  const maxPlatformCount = Math.max(
    ...platformData.map((item) => item.count),
    1
  );

  // =========================
  // STATUS DATA
  // =========================
  const statusData = [
    {
      name: "Draft",
      count: draftCount,
      icon: "✎",
    },
    {
      name: "Scheduled",
      count: scheduledCount,
      icon: "◷",
    },
    {
      name: "Published",
      count: publishedCount,
      icon: "✓",
    },
  ];

  // =========================
  // RECENT ACTIVITY
  // =========================
  const recentActivity = useMemo(() => {
    return [...posts]
      .sort((a, b) => {
        const dateA = new Date(
          a.created_at || 0
        ).getTime();

        const dateB = new Date(
          b.created_at || 0
        ).getTime();

        return dateB - dateA;
      })
      .slice(0, 6);
  }, [posts]);

  // =========================
  // HELPERS
  // =========================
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

  const getStatusStyle = (status) => {
    if (status === "Published") {
      return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15";
    }

    if (status === "Scheduled") {
      return "bg-amber-500/10 text-amber-400 border border-amber-500/15";
    }

    return "bg-cyan-400/[0.08] text-cyan-300 border border-cyan-400/15";
  };

  const completionPercentage =
    totalPosts > 0
      ? Math.round(
          (publishedCount / totalPosts) * 100
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#070D14] text-white">

      {/* HEADER */}
      <ThePostifyPageHeader
        eyebrow="Content Insights"
        title="Analytics"
        description="Understand your content workflow across LinkedIn, Bluesky and Telegram."
        actionText="+ Create Post"
        actionLink="/create-post"
        secondaryText="Dashboard"
        secondaryLink="/dashboard"
      />

      {/* MAIN */}
      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-6 lg:px-8">

        {/* LOADING */}
        {isLoading && (
          <div className="mb-6 rounded-2xl border border-cyan-400/10 bg-[#0B1520] px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-400" />
              <p className="text-xs text-slate-400">
                Loading analytics data...
              </p>
            </div>
          </div>
        )}

        {/* ERROR */}
        {error && !isLoading && (
          <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/[0.05] px-5 py-4">
            <p className="text-xs leading-5 text-red-400">
              {error}
            </p>
          </div>
        )}

        {/* TOP STATS */}
        <section className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {/* TOTAL CONTENT */}
          <div className="group rounded-2xl border border-white/[0.07] bg-[#0B1520] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/25 hover:bg-[#0D1B27]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400">
                  Total Content
                </p>

                <h2 className="mt-3 text-3xl font-bold text-white">
                  {totalPosts}
                </h2>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/[0.08] text-cyan-300">
                ✦
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              All created posts
            </p>
          </div>

          {/* PUBLISHED */}
          <div className="group rounded-2xl border border-white/[0.07] bg-[#0B1520] p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-400/25 hover:bg-[#0D1B27]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400">
                  Published
                </p>

                <h2 className="mt-3 text-3xl font-bold text-emerald-400">
                  {publishedCount}
                </h2>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                ✓
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Published content
            </p>
          </div>

          {/* SCHEDULED */}
          <div className="group rounded-2xl border border-white/[0.07] bg-[#0B1520] p-5 transition duration-300 hover:-translate-y-1 hover:border-amber-400/25 hover:bg-[#0D1B27]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400">
                  Scheduled
                </p>

                <h2 className="mt-3 text-3xl font-bold text-amber-400">
                  {scheduledCount}
                </h2>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/10 text-amber-400">
                ◷
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Upcoming content
            </p>
          </div>

          {/* PLATFORMS */}
          <div className="group rounded-2xl border border-white/[0.07] bg-[#0B1520] p-5 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/25 hover:bg-[#0D1B27]">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-400">
                  Platforms Used
                </p>

                <h2 className="mt-3 text-3xl font-bold text-cyan-300">
                  {totalPlatformsUsed}
                </h2>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/[0.08] text-cyan-300">
                ◎
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Active content channels
            </p>
          </div>

        </section>

        {/* ANALYTICS GRID */}
        <section className="mt-6 grid gap-6 lg:grid-cols-2">

          {/* PLATFORM BREAKDOWN */}
          <div className="rounded-3xl border border-white/[0.07] bg-[#0B1520] p-5 sm:p-6">

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                Distribution
              </p>

              <h2 className="mt-2 text-xl font-semibold text-white">
                Platform Breakdown
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Content prepared for each supported platform.
              </p>
            </div>

            <div className="mt-7 space-y-6">
              {platformData.map((platform) => {
                const width =
                  (platform.count / maxPlatformCount) * 100;

                const percentage =
                  totalPosts > 0
                    ? Math.round(
                        (platform.count / totalPosts) * 100
                      )
                    : 0;

                return (
                  <div key={platform.name}>

                    <div className="flex items-center justify-between gap-4">

                      <div className="flex items-center gap-3">

                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.07] bg-[#101D29]">
                          <ThePostifyPlatformIcon
                            platform={platform.name}
                            size={19}
                          />
                        </div>

                        <span className="text-sm font-medium text-slate-300">
                          {platform.name}
                        </span>

                      </div>

                      <span className="text-sm font-semibold text-white">
                        {platform.count}
                      </span>

                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-300 transition-all duration-700"
                        style={{
                          width: `${width}%`,
                        }}
                      />
                    </div>

                    <p className="mt-2 text-[11px] text-slate-500">
                      {percentage}% of total content
                    </p>

                  </div>
                );
              })}
            </div>
          </div>

          {/* CONTENT STATUS */}
          <div className="rounded-3xl border border-white/[0.07] bg-[#0B1520] p-5 sm:p-6">

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                Workflow
              </p>

              <h2 className="mt-2 text-xl font-semibold text-white">
                Content Status
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Current state of your content library.
              </p>
            </div>

            <div className="mt-6 space-y-4">
              {statusData.map((item) => {
                const percentage =
                  totalPosts > 0
                    ? Math.round(
                        (item.count / totalPosts) * 100
                      )
                    : 0;

                return (
                  <div
                    key={item.name}
                    className="rounded-2xl border border-white/[0.06] bg-[#07111B] p-4"
                  >
                    <div className="flex items-center gap-4">

                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${getStatusStyle(
                          item.name
                        )}`}
                      >
                        {item.icon}
                      </div>

                      <div className="min-w-0 flex-1">

                        <div className="flex items-center justify-between gap-4">
                          <span className="text-sm font-medium text-white">
                            {item.name}
                          </span>

                          <span className="text-sm font-bold text-white">
                            {item.count}
                          </span>
                        </div>

                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-300 transition-all duration-700"
                            style={{
                              width: `${percentage}%`,
                            }}
                          />
                        </div>

                        <p className="mt-2 text-[11px] text-slate-500">
                          {percentage}% of all content
                        </p>

                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* COMPLETION */}
            <div className="mt-5 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.04] p-4">

              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Published completion
                </span>

                <span className="text-sm font-bold text-cyan-300">
                  {completionPercentage}%
                </span>
              </div>

              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-cyan-300 transition-all duration-700"
                  style={{
                    width: `${completionPercentage}%`,
                  }}
                />
              </div>

            </div>
          </div>
        </section>

        {/* RECENT ACTIVITY */}
        <section className="mt-6 rounded-3xl border border-white/[0.07] bg-[#0B1520] p-5 sm:p-6">

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                Activity
              </p>

              <h2 className="mt-2 text-xl font-semibold text-white">
                Recent Content Activity
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Latest content created in your workspace.
              </p>
            </div>

            <Link
              to="/content-library"
              className="text-xs font-medium text-cyan-300 transition hover:text-cyan-200"
            >
              Open Library →
            </Link>

          </div>

          <div className="mt-6 overflow-hidden rounded-2xl border border-white/[0.06]">

            {recentActivity.length === 0 ? (

              <div className="px-6 py-14 text-center">

                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.07] text-xl text-cyan-300">
                  ✨
                </div>

                <h3 className="mt-4 text-sm font-semibold text-white">
                  No analytics data yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-slate-500">
                  Create your first post to start seeing
                  content insights.
                </p>

                <Link
                  to="/create-post"
                  className="mt-5 inline-block rounded-xl border border-cyan-300/20 bg-cyan-400 px-4 py-2.5 text-xs font-semibold text-[#06111A] transition hover:bg-cyan-300"
                >
                  Create First Post
                </Link>

              </div>

            ) : (

              <div className="divide-y divide-white/[0.06]">

                {recentActivity.map((post) => (
                  <div
                    key={post.id}
                    className="flex flex-col gap-4 p-4 transition hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                  >

                    <div className="flex min-w-0 items-start gap-4">

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/10 bg-cyan-400/[0.07] text-cyan-300">
                        ✦
                      </div>

                      <div className="min-w-0">

                        <p className="line-clamp-2 text-sm leading-6 text-slate-300">
                          {post.content || "Untitled content"}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">

                          <span className="text-[11px] text-slate-500">
                            {formatDate(post.created_at)}
                          </span>

                          {(post.platforms || []).map(
                            (platform) => (
                              <span
                                key={platform}
                                className="flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-[#101D29] px-2 py-1 text-[10px] text-slate-300"
                              >
                                <ThePostifyPlatformIcon
                                  platform={platform}
                                  size={12}
                                />
                                {platform}
                              </span>
                            )
                          )}

                        </div>
                      </div>
                    </div>

                    <span
                      className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-[11px] font-medium ${getStatusStyle(
                        post.status
                      )}`}
                    >
                      {post.status || "Draft"}
                    </span>

                  </div>
                ))}

              </div>

            )}
          </div>
        </section>

        {/* BACKEND NOTICE */}
        <section className="mt-6 rounded-2xl border border-cyan-400/10 bg-cyan-400/[0.035] px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-cyan-300">ⓘ</span>

            <p className="text-xs leading-6 text-slate-400">
              Analytics are connected to your backend.
              Real likes, comments, shares, reach and engagement
              metrics will require social platform API integration.
            </p>
          </div>
        </section>

      </main>
    </div>
  );
};

export default ThePostifyAnalytics;
