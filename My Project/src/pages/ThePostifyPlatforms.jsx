
import React, { useEffect, useState } from "react";
import ThePostifyPageHeader from "../components/ThePostifyPageHeader";

const DEFAULT_PLATFORMS = [
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: "in",
    description:
      "Share professional updates, articles and business content.",
    color: "blue",
    connected: false,
    username: "",
    integrationStatus: "available",
    accountLabel: "LinkedIn Account",
    placeholder: "Enter your LinkedIn name",
  },
  {
    id: "bluesky",
    name: "Bluesky",
    icon: "🦋",
    description:
      "Share short-form posts, updates and conversations with your community.",
    color: "sky",
    connected: false,
    username: "",
    integrationStatus: "pending",
    accountLabel: "Bluesky Handle",
    placeholder: "yourname.bsky.social",
  },
  {
    id: "telegram",
    name: "Telegram",
    icon: "➤",
    description:
      "Share announcements, updates and content with your Telegram channel.",
    color: "telegram",
    connected: false,
    username: "",
    integrationStatus: "pending",
    accountLabel: "Telegram Channel",
    placeholder: "@your_channel",
  },
];

const ThePostifyPlatforms = () => {
  const [platforms, setPlatforms] = useState(DEFAULT_PLATFORMS);
  const [message, setMessage] = useState("");

  // =========================
  // LOAD SAVED PLATFORMS
  // =========================
  useEffect(() => {
    const loadPlatforms = () => {
      try {
        const savedPlatforms = JSON.parse(
          localStorage.getItem("thePostifyPlatforms") || "null"
        );

        if (!Array.isArray(savedPlatforms)) {
          setPlatforms(DEFAULT_PLATFORMS);
          return;
        }

        const updatedPlatforms = DEFAULT_PLATFORMS.map((defaultPlatform) => {
          const savedPlatform = savedPlatforms.find(
            (platform) => platform.id === defaultPlatform.id
          );

          if (!savedPlatform) {
            return defaultPlatform;
          }

          return {
            ...defaultPlatform,
            username: savedPlatform.username || "",
            // Only LinkedIn keeps its previously saved connection status.
            // Bluesky and Telegram require real API authentication.
            connected:
              defaultPlatform.id === "linkedin"
                ? Boolean(savedPlatform.connected)
                : false,
          };
        });

        setPlatforms(updatedPlatforms);
      } catch (error) {
        console.error("Unable to load saved platforms:", error);
        setPlatforms(DEFAULT_PLATFORMS);
      }
    };

    loadPlatforms();

    window.addEventListener(
      "thePostifyDataUpdated",
      loadPlatforms
    );

    window.addEventListener("storage", loadPlatforms);

    return () => {
      window.removeEventListener(
        "thePostifyDataUpdated",
        loadPlatforms
      );

      window.removeEventListener("storage", loadPlatforms);
    };
  }, []);

  // =========================
  // SAVE PLATFORMS
  // =========================
  const savePlatforms = (updatedPlatforms) => {
    setPlatforms(updatedPlatforms);

    localStorage.setItem(
      "thePostifyPlatforms",
      JSON.stringify(updatedPlatforms)
    );

    window.dispatchEvent(
      new Event("thePostifyDataUpdated")
    );
  };

  // =========================
  // CONNECT / DISCONNECT
  // =========================
  const toggleConnection = (id) => {
    const selectedPlatform = platforms.find(
      (platform) => platform.id === id
    );

    if (!selectedPlatform) return;

    // Bluesky and Telegram need real API authentication.
    if (id !== "linkedin") {
      setMessage(
        `${selectedPlatform.name} API integration is not connected yet.`
      );
      return;
    }

    const updatedPlatforms = platforms.map((platform) => {
      if (platform.id !== id) {
        return platform;
      }

      const willConnect = !platform.connected;

      return {
        ...platform,
        connected: willConnect,
        username: willConnect
          ? platform.username || "your_account"
          : "",
      };
    });

    savePlatforms(updatedPlatforms);

    setMessage(
      selectedPlatform.connected
        ? "LinkedIn disconnected."
        : "LinkedIn connection status updated."
    );

    setTimeout(() => {
      setMessage("");
    }, 2500);
  };

  // =========================
  // UPDATE USERNAME
  // =========================
  const updateUsername = (id, value) => {
    const updatedPlatforms = platforms.map((platform) =>
      platform.id === id
        ? {
            ...platform,
            username: value,
          }
        : platform
    );

    savePlatforms(updatedPlatforms);
  };

  // =========================
  // PLATFORM STATS
  // =========================
  const connectedCount = platforms.filter(
    (platform) => platform.connected
  ).length;

  const availableCount = platforms.length - connectedCount;

  // =========================
  // PLATFORM COLORS
  // =========================
  const getPlatformColor = (color) => {
    const colors = {
      blue: "bg-blue-500/10 text-blue-400",
      sky: "bg-sky-500/10 text-sky-400",
      telegram: "bg-cyan-500/10 text-cyan-400",
    };

    return colors[color] || "bg-white/10 text-white";
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* HEADER */}
      <ThePostifyPageHeader
        eyebrow="Social Connections"
        title="Platforms"
        description="Manage your social platforms and choose where your content workflow is prepared to publish."
        actionText="+ Create Post"
        actionLink="/create-post"
        secondaryText="Dashboard"
        secondaryLink="/dashboard"
      />

      {/* MAIN */}
      <main className="mx-auto max-w-7xl px-6 py-8">

        {/* MESSAGE */}
        {message && (
          <div className="mb-6 rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.06] px-5 py-4">
            <p className="text-sm text-cyan-300">
              {message}
            </p>
          </div>
        )}

        {/* STATS */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3">

          {/* TOTAL */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:-translate-y-1 hover:border-cyan-500/30">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total Platforms
                </p>

                <h2 className="mt-3 text-3xl font-bold text-white">
                  {platforms.length}
                </h2>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                ◎
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Supported platforms
            </p>
          </div>

          {/* CONNECTED */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:-translate-y-1 hover:border-green-500/20">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Connected
                </p>

                <h2 className="mt-3 text-3xl font-bold text-green-400">
                  {connectedCount}
                </h2>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
                ✓
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Connected accounts
            </p>
          </div>

          {/* NOT CONNECTED */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:-translate-y-1 hover:border-cyan-500/30">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Not Connected
                </p>

                <h2 className="mt-3 text-3xl font-bold text-cyan-400">
                  {availableCount}
                </h2>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                +
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Pending connections
            </p>
          </div>
        </section>

        {/* PLATFORM SECTION */}
        <section className="mt-8">

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
              Your Platforms
            </p>

            <h2 className="mt-2 text-xl font-semibold text-white">
              Manage connections
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Connect and manage LinkedIn, Bluesky and Telegram
              from The Postify.
            </p>
          </div>

          {/* PLATFORM CARDS */}
          <div className="mt-5 grid gap-5 md:grid-cols-2">

            {platforms.map((platform) => {
              const isPending =
                platform.integrationStatus === "pending";

              return (
                <article
                  key={platform.id}
                  className={`rounded-3xl border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-cyan-950/20 ${
                    platform.connected
                      ? "border-green-500/20 bg-green-500/[0.02]"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >

                  {/* PLATFORM HEADING */}
                  <div className="flex items-start justify-between gap-4">

                    <div className="flex min-w-0 items-center gap-4">

                      <div
                        className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-xl font-bold ${getPlatformColor(
                          platform.color
                        )}`}
                      >
                        {platform.icon}
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-white">
                          {platform.name}
                        </h3>

                        <p className="mt-1 text-xs leading-5 text-slate-500">
                          {platform.description}
                        </p>
                      </div>
                    </div>

                    {/* STATUS BADGE */}
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium ${
                        platform.connected
                          ? "bg-green-500/10 text-green-400"
                          : isPending
                            ? "bg-cyan-500/10 text-cyan-400"
                            : "bg-white/5 text-slate-500"
                      }`}
                    >
                      {platform.connected
                        ? "Connected"
                        : isPending
                          ? "API Pending"
                          : "Not Connected"}
                    </span>

                  </div>

                  {/* ACCOUNT INPUT */}
                  <div className="mt-6">

                    <label className="mb-2 block text-xs font-medium text-slate-400">
                      {platform.accountLabel}
                    </label>

                    <input
                      type="text"
                      value={platform.username}
                      onChange={(e) =>
                        updateUsername(
                          platform.id,
                          e.target.value
                        )
                      }
                      placeholder={platform.placeholder}
                      className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-400/60 focus:ring-1 focus:ring-cyan-400/20"
                    />

                  </div>

                  {/* STATUS INFORMATION */}
                  <div className="mt-4 rounded-2xl border border-white/5 bg-black/30 p-4">

                    <div className="flex items-center gap-3">

                      <div
                        className={`h-2.5 w-2.5 rounded-full ${
                          platform.connected
                            ? "bg-green-400 shadow-lg shadow-green-500/40"
                            : isPending
                              ? "bg-cyan-400"
                              : "bg-slate-700"
                        }`}
                      />

                      <div>
                        <p className="text-xs font-medium text-slate-300">
                          Publishing Status
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {platform.connected
                            ? "LinkedIn is marked as connected in your workspace."
                            : isPending
                              ? "Real API authentication and publishing are not connected yet."
                              : "Connect your LinkedIn account to enable it in your workspace."}
                        </p>
                      </div>

                    </div>
                  </div>

                  {/* ACTION BUTTON */}
                  {isPending ? (
                    <button
                      type="button"
                      disabled
                      className="mt-5 w-full cursor-not-allowed rounded-xl border border-cyan-500/20 bg-cyan-500/[0.05] px-5 py-3 text-sm font-semibold text-cyan-400/70"
                    >
                      API Integration Pending
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        toggleConnection(platform.id)
                      }
                      className={`mt-5 w-full rounded-xl px-5 py-3 text-sm font-semibold transition duration-300 ${
                        platform.connected
                          ? "border border-red-500/20 bg-red-500/10 text-red-400 hover:bg-red-500/20"
                          : "bg-gradient-to-r from-cyan-300 to-cyan-600 text-black shadow-lg shadow-cyan-900/30 hover:scale-[1.01] hover:shadow-cyan-900/50"
                      }`}
                    >
                      {platform.connected
                        ? "Disconnect Platform"
                        : "Connect Platform"}
                    </button>
                  )}

                </article>
              );
            })}

          </div>
        </section>

        {/* WORKFLOW */}
        <section className="mt-8 rounded-3xl border border-cyan-500/10 bg-white/[0.03] p-6 sm:p-7">

          <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">

            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
                Content Workflow
              </p>

              <h2 className="mt-2 text-2xl font-semibold text-white">
                One workspace, three platforms
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                Create your content once, select the platforms
                you need, then manage your drafts, scheduled
                posts and publishing workflow from one place.
              </p>

              <div className="mt-6 flex flex-wrap gap-2">

                {platforms.map((platform) => (
                  <span
                    key={platform.id}
                    className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                      platform.connected
                        ? "bg-green-500/10 text-green-400"
                        : platform.integrationStatus === "pending"
                          ? "bg-cyan-500/10 text-cyan-400"
                          : "bg-white/5 text-slate-500"
                    }`}
                  >
                    {platform.name}
                  </span>
                ))}

              </div>
            </div>

            {/* WORKFLOW STEPS */}
            <div className="rounded-2xl border border-white/5 bg-black/30 p-5">

              <div className="space-y-4">

                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                    1
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      Create
                    </p>

                    <p className="text-xs text-slate-500">
                      Write or generate content
                    </p>
                  </div>
                </div>

                <div className="h-px bg-white/5" />

                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                    2
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      Select
                    </p>

                    <p className="text-xs text-slate-500">
                      Choose your platforms
                    </p>
                  </div>
                </div>

                <div className="h-px bg-white/5" />

                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
                    3
                  </div>

                  <div>
                    <p className="text-sm font-medium text-white">
                      Schedule
                    </p>

                    <p className="text-xs text-slate-500">
                      Plan your publishing workflow
                    </p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* FRONTEND NOTICE */}
        <section className="mt-6 rounded-2xl border border-cyan-500/20 bg-cyan-500/[0.04] px-5 py-4">
          <p className="text-xs leading-5 text-cyan-300">
            Bluesky and Telegram API integrations are pending.
            Their account details can be entered here, but
            actual authentication and publishing will only
            become available after backend API integration.
            LinkedIn's existing saved connection status is preserved.
          </p>
        </section>

      </main>
    </div>
  );
};

export default ThePostifyPlatforms;
