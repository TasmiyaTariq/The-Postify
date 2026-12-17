
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ThePostifyPageHeader from "../components/ThePostifyPageHeader";

const API_URL = "http://localhost:5000/api/settings";
const LINKEDIN_API_URL = "http://localhost:5000/api/auth/linkedin";

const DEFAULT_SETTINGS = {
  defaultPlatform: "LinkedIn",
  defaultTone: "Professional",
  emailNotifications: true,
  scheduleNotifications: true,
  contentNotifications: true,
  theme: "dark",
};

const PLATFORM_OPTIONS = ["LinkedIn", "Bluesky", "Telegram"];

const TONE_OPTIONS = [
  "Professional",
  "Friendly",
  "Casual",
  "Bold",
  "Educational",
];

// =========================
// CONVERT API SETTINGS
// =========================
const fromApiSettings = (settings = {}) => {
  const savedPlatform =
    settings.default_platform || DEFAULT_SETTINGS.defaultPlatform;

  return {
    defaultPlatform: PLATFORM_OPTIONS.includes(savedPlatform)
      ? savedPlatform
      : DEFAULT_SETTINGS.defaultPlatform,

    defaultTone: settings.default_tone || DEFAULT_SETTINGS.defaultTone,

    emailNotifications:
      settings.email_notifications === undefined
        ? DEFAULT_SETTINGS.emailNotifications
        : Boolean(settings.email_notifications),

    scheduleNotifications:
      settings.schedule_notifications === undefined
        ? DEFAULT_SETTINGS.scheduleNotifications
        : Boolean(settings.schedule_notifications),

    contentNotifications:
      settings.content_notifications === undefined
        ? DEFAULT_SETTINGS.contentNotifications
        : Boolean(settings.content_notifications),

    theme: settings.theme === "light" ? "light" : "dark",
  };
};

// =========================
// CONVERT SETTINGS TO API
// =========================
const toApiSettings = (settings) => ({
  default_platform: settings.defaultPlatform,
  default_tone: settings.defaultTone,
  email_notifications: settings.emailNotifications,
  schedule_notifications: settings.scheduleNotifications,
  content_notifications: settings.contentNotifications,
  theme: settings.theme,
});

// =========================
// LOAD LOCAL PREFERENCES
// =========================
const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem("thePostifyPreferences");

    if (saved) {
      const preferences = JSON.parse(saved);
      return preferences.theme === "light" ? "light" : "dark";
    }
  } catch (error) {
    console.error("Could not load saved theme:", error);
  }

  return DEFAULT_SETTINGS.theme;
};

// =========================
// MAIN SETTINGS COMPONENT
// =========================
const ThePostifySettings = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const [defaultPlatform, setDefaultPlatform] = useState(
    DEFAULT_SETTINGS.defaultPlatform
  );

  const [defaultTone, setDefaultTone] = useState(
    DEFAULT_SETTINGS.defaultTone
  );

  const [emailNotifications, setEmailNotifications] = useState(
    DEFAULT_SETTINGS.emailNotifications
  );

  const [scheduleNotifications, setScheduleNotifications] = useState(
    DEFAULT_SETTINGS.scheduleNotifications
  );

  const [contentNotifications, setContentNotifications] = useState(
    DEFAULT_SETTINGS.contentNotifications
  );

  const [theme, setTheme] = useState(getInitialTheme);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [isConnectingLinkedIn, setIsConnectingLinkedIn] =
    useState(false);

  const [linkedinConnected, setLinkedinConnected] = useState(false);
  const [isCheckingLinkedIn, setIsCheckingLinkedIn] = useState(true);

  const getToken = () => localStorage.getItem("thePostifyToken");

  // =========================
  // APPLY THEME
  // =========================
  const applyTheme = (nextTheme) => {
    document.documentElement.classList.toggle(
      "light",
      nextTheme === "light"
    );

    document.documentElement.style.colorScheme =
      nextTheme === "light" ? "light" : "dark";
  };

  // Apply theme immediately when it changes
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  // =========================
  // CURRENT SETTINGS
  // =========================
  const getCurrentSettings = () => ({
    defaultPlatform,
    defaultTone,
    emailNotifications,
    scheduleNotifications,
    contentNotifications,
    theme,
  });

  // =========================
  // LOAD PROFILE AND SETTINGS
  // =========================
  useEffect(() => {
    let cancelled = false;

    const loadSettings = async () => {
      try {
        // Load profile
        const savedProfile = localStorage.getItem(
          "thePostifyProfile"
        );

        if (savedProfile) {
          try {
            const profile = JSON.parse(savedProfile);

            if (!cancelled) {
              setFullName(
                profile?.fullName || profile?.full_name || ""
              );

              setEmail(profile?.email || "");
            }
          } catch {
            // Ignore invalid profile data.
          }
        }

        // Load account fallback
        const savedAccount = localStorage.getItem(
          "thePostifyAccount"
        );

        if (savedAccount) {
          try {
            const account = JSON.parse(savedAccount);

            if (!cancelled) {
              setFullName((current) =>
                current || account?.fullName || ""
              );

              setEmail((current) =>
                current || account?.email || ""
              );
            }
          } catch {
            // Ignore invalid account data.
          }
        }

        const token = getToken();

        if (!token) {
          if (!cancelled) {
            setMessage(
              "Please sign in again to load your saved settings."
            );

            setMessageType("error");
          }

          return;
        }

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load settings."
          );
        }

        if (cancelled) return;

        if (data.settings) {
          const preferences = fromApiSettings(data.settings);

          setDefaultPlatform(preferences.defaultPlatform);
          setDefaultTone(preferences.defaultTone);

          setEmailNotifications(preferences.emailNotifications);
          setScheduleNotifications(preferences.scheduleNotifications);
          setContentNotifications(preferences.contentNotifications);

          setTheme(preferences.theme);

          applyTheme(preferences.theme);

          localStorage.setItem(
            "thePostifyPreferences",
            JSON.stringify(preferences)
          );
        }

        setMessage("");
      } catch (error) {
        if (!cancelled) {
          setMessage(
            error.message || "Failed to load settings."
          );

          setMessageType("error");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadSettings();

    return () => {
      cancelled = true;
    };
  }, []);

  // =========================
  // CHECK LINKEDIN STATUS
  // =========================
  const checkLinkedInStatus = async () => {
    const token = getToken();

    if (!token) {
      setLinkedinConnected(false);
      setIsCheckingLinkedIn(false);
      return;
    }

    setIsCheckingLinkedIn(true);

    const controller = new AbortController();

    const timeoutId = setTimeout(
      () => controller.abort(),
      10000
    );

    try {
      const response = await fetch(
        `${LINKEDIN_API_URL}/status`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to check LinkedIn status."
        );
      }

      setLinkedinConnected(data.connected === true);
    } catch (error) {
      console.error("LinkedIn status check failed:", error);

      setLinkedinConnected(false);

      if (error.name === "AbortError") {
        setMessage(
          "LinkedIn status request timed out. Check your backend."
        );

        setMessageType("error");
      }
    } finally {
      clearTimeout(timeoutId);
      setIsCheckingLinkedIn(false);
    }
  };

  // =========================
  // LINKEDIN OAUTH RETURN
  // =========================
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const linkedinStatus = params.get("linkedin");

    if (linkedinStatus === "connected") {
      setMessage(
        "LinkedIn authorization returned successfully. Verifying connection..."
      );

      setMessageType("info");
    } else if (linkedinStatus === "failed") {
      setMessage(
        "LinkedIn connection failed. Please try again."
      );

      setMessageType("error");
    } else if (linkedinStatus === "denied") {
      setMessage(
        "LinkedIn authorization was cancelled."
      );

      setMessageType("error");
    }

    if (linkedinStatus) {
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );
    }

    checkLinkedInStatus();
  }, []);

  // =========================
  // CONNECT LINKEDIN
  // =========================
  const connectLinkedIn = async () => {
    const token = getToken();

    if (!token) {
      setMessage(
        "Please sign in again before connecting LinkedIn."
      );

      setMessageType("error");
      return;
    }

    setIsConnectingLinkedIn(true);
    setMessage("");

    const controller = new AbortController();

    const timeoutId = setTimeout(
      () => controller.abort(),
      10000
    );

    try {
      const response = await fetch(
        `${LINKEDIN_API_URL}/connect`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          signal: controller.signal,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.authorizationUrl) {
        throw new Error(
          data.message ||
            `LinkedIn request failed (${response.status}).`
        );
      }

      window.location.assign(data.authorizationUrl);
    } catch (error) {
      setMessage(
        error.name === "AbortError"
          ? "Backend did not respond within 10 seconds. Check the backend terminal."
          : error.message || "Failed to connect LinkedIn."
      );

      setMessageType("error");
      setIsConnectingLinkedIn(false);
    } finally {
      clearTimeout(timeoutId);
    }
  };

  // =========================
  // THEME
  // =========================
  const toggleTheme = (nextTheme) => {
    setTheme(nextTheme);
    applyTheme(nextTheme);
    setMessage("");
  };

  // =========================
  // SAVE SETTINGS
  // =========================
  const saveSettings = async () => {
    const token = getToken();

    if (!token) {
      setMessage(
        "Please sign in again before saving settings."
      );

      setMessageType("error");
      return;
    }

    setIsSaving(true);
    setMessage("");

    try {
      const settings = getCurrentSettings();

      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(toApiSettings(settings)),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to save settings."
        );
      }

      const savedSettings = data.settings
        ? fromApiSettings(data.settings)
        : settings;

      setDefaultPlatform(savedSettings.defaultPlatform);
      setDefaultTone(savedSettings.defaultTone);

      setEmailNotifications(savedSettings.emailNotifications);
      setScheduleNotifications(savedSettings.scheduleNotifications);
      setContentNotifications(savedSettings.contentNotifications);

      setTheme(savedSettings.theme);
      applyTheme(savedSettings.theme);

      localStorage.setItem(
        "thePostifyPreferences",
        JSON.stringify(savedSettings)
      );

      const profileData = {
        fullName: fullName.trim(),
        email: email.trim(),
      };

      localStorage.setItem(
        "thePostifyProfile",
        JSON.stringify(profileData)
      );

      window.dispatchEvent(
        new Event("thePostifyDataUpdated")
      );

      setMessage("Settings saved successfully.");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error.message || "Failed to save settings."
      );

      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  };

  // =========================
  // RESET SETTINGS
  // =========================
  const resetSettings = async () => {
    const token = getToken();

    if (!token) {
      setMessage(
        "Please sign in again before resetting settings."
      );

      setMessageType("error");
      return;
    }

    setIsSaving(true);
    setMessage("");

    try {
      const response = await fetch(API_URL, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(toApiSettings(DEFAULT_SETTINGS)),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to reset settings."
        );
      }

      const settings = data.settings
        ? fromApiSettings(data.settings)
        : DEFAULT_SETTINGS;

      setDefaultPlatform(settings.defaultPlatform);
      setDefaultTone(settings.defaultTone);

      setEmailNotifications(settings.emailNotifications);
      setScheduleNotifications(settings.scheduleNotifications);
      setContentNotifications(settings.contentNotifications);

      setTheme(settings.theme);
      applyTheme(settings.theme);

      localStorage.setItem(
        "thePostifyPreferences",
        JSON.stringify(settings)
      );

      window.dispatchEvent(
        new Event("thePostifyDataUpdated")
      );

      setMessage("Preferences reset to default.");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error.message || "Failed to reset settings."
      );

      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  };

  // =========================
  // RENDER
  // =========================
  return (
    <div className="thepostify-settings min-h-screen bg-black text-white">
      <ThePostifyPageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Manage your profile, publishing preferences, notifications and workspace appearance."
        actionText="+ Create Post"
        actionLink="/create-post"
        secondaryText="Dashboard"
        secondaryLink="/dashboard"
      />

      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-6">
        {/* LOADING */}
        {isLoading && (
          <div className="mb-5 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-400">
            Loading your saved settings...
          </div>
        )}

        {/* PROFILE */}
        <section className="rounded-3xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-cyan-300 text-xl font-black text-black shadow-lg shadow-cyan-900/20">
              {fullName.trim().charAt(0).toUpperCase() || "T"}
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">
                Profile
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                Update the information used across your workspace.
              </p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-500"
              >
                Full name
              </label>

              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-500/40 focus:bg-white/[0.05]"
              />

              <p className="mt-2 text-xs text-slate-600">
                Profile details are currently stored locally.
              </p>
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-500"
              >
                Work email
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-700 focus:border-cyan-500/40 focus:bg-white/[0.05]"
              />

              <p className="mt-2 text-xs text-slate-600">
                Changing your account email requires a separate account API.
              </p>
            </div>
          </div>
        </section>

        {/* PUBLISHING PREFERENCES */}
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">
            Publishing Preferences
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Choose the defaults used when creating a new post.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="defaultPlatform"
                className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-500"
              >
                Default platform
              </label>

              <select
                id="defaultPlatform"
                value={defaultPlatform}
                onChange={(event) =>
                  setDefaultPlatform(event.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500/40"
              >
                {PLATFORM_OPTIONS.map((platform) => (
                  <option key={platform} value={platform}>
                    {platform}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="defaultTone"
                className="mb-2 block text-xs font-medium uppercase tracking-[0.16em] text-slate-500"
              >
                Default tone
              </label>

              <select
                id="defaultTone"
                value={defaultTone}
                onChange={(event) =>
                  setDefaultTone(event.target.value)
                }
                className="w-full rounded-xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-500/40"
              >
                {TONE_OPTIONS.map((toneOption) => (
                  <option key={toneOption} value={toneOption}>
                    {toneOption}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* NOTIFICATIONS */}
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">
            Notifications
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Control which workspace updates you want to receive.
          </p>

          <div className="mt-6 space-y-3">
            <SettingToggle
              title="Email notifications"
              description="Receive important workspace updates by email."
              enabled={emailNotifications}
              onChange={setEmailNotifications}
            />

            <SettingToggle
              title="Schedule reminders"
              description="Get notified about upcoming scheduled posts."
              enabled={scheduleNotifications}
              onChange={setScheduleNotifications}
            />

            <SettingToggle
              title="Content activity"
              description="Receive updates when content is created or changed."
              enabled={contentNotifications}
              onChange={setContentNotifications}
            />
          </div>
        </section>

        {/* APPEARANCE */}
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">
            Appearance
          </h2>

          <p className="mt-1 text-sm text-slate-600">
            Choose how The Postify should look on your device.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <ThemeCard
              title="Dark"
              description="Professional dark workspace"
              active={theme === "dark"}
              onClick={() => toggleTheme("dark")}
              previewClass="theme-preview-dark"
            />

            <ThemeCard
              title="Light"
              description="Clean and bright workspace"
              active={theme === "light"}
              onClick={() => toggleTheme("light")}
              previewClass="theme-preview-light"
            />
          </div>
        </section>

        {/* SOCIAL ACCOUNT CONNECTIONS */}
        <section className="mt-6 rounded-3xl border border-white/10 bg-white/[0.02] p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-white">
            Social Account Connections
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Manage your LinkedIn, Bluesky and Telegram integrations.
          </p>

          {/* LINKEDIN */}
          <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-lg font-bold text-blue-400">
                  in
                </div>

                <div>
                  <p className="font-medium text-white">LinkedIn</p>

                  <p className="mt-1 text-xs text-slate-500">
                    Authorize The Postify to share posts on your behalf.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {isCheckingLinkedIn ? (
                  <span className="text-sm text-slate-400">
                    Checking connection...
                  </span>
                ) : linkedinConnected ? (
                  <span
                    className="inline-flex items-center gap-2 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm font-semibold text-green-400"
                    role="status"
                  >
                    ✓ LinkedIn Connected
                  </span>
                ) : (
                  <span
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-400"
                    role="status"
                  >
                    Not connected
                  </span>
                )}

                <button
                  type="button"
                  onClick={connectLinkedIn}
                  disabled={isConnectingLinkedIn}
                  className="rounded-xl bg-[#0A66C2] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#004182] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isConnectingLinkedIn
                    ? "Connecting..."
                    : linkedinConnected
                      ? "Reconnect"
                      : "Connect LinkedIn"}
                </button>

                <button
                  type="button"
                  onClick={checkLinkedInStatus}
                  disabled={isCheckingLinkedIn}
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/[0.07] disabled:opacity-50"
                >
                  Refresh status
                </button>
              </div>
            </div>
          </div>

          {/* BLUESKY */}
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 text-xl">
                  🦋
                </div>

                <div>
                  <p className="font-medium text-white">Bluesky</p>

                  <p className="mt-1 text-xs text-slate-500">
                    Connect using a Bluesky handle and App Password.
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-full bg-cyan-500/10 px-3 py-1 text-[11px] font-medium text-cyan-400">
                API Integration Pending
              </span>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-600">
              Bluesky authentication and publishing will be enabled
              after the backend integration is completed.
            </p>
          </div>

          {/* TELEGRAM */}
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/10 text-xl text-cyan-400">
                  ➤
                </div>

                <div>
                  <p className="font-medium text-white">Telegram</p>

                  <p className="mt-1 text-xs text-slate-500">
                    Connect a Telegram bot to publish channel updates.
                  </p>
                </div>
              </div>

              <span className="w-fit rounded-full bg-cyan-500/10 px-3 py-1 text-[11px] font-medium text-cyan-400">
                API Integration Pending
              </span>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-600">
              Telegram Bot authentication and channel publishing
              will be enabled after the backend integration is completed.
            </p>
          </div>
        </section>

        {/* ACCOUNT ACTIONS */}
        <section className="mt-6 rounded-3xl border border-white/10 bg-gradient-to-br from-cyan-500/[0.05] to-cyan-300/[0.05] p-5 sm:p-6">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Account
              </h2>

              <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
                Sign in to access your account and securely load your saved preferences.
              </p>
            </div>

            <Link
              to="/sign-in"
              className="inline-flex rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white"
            >
              Account Login
            </Link>
          </div>
        </section>

        {/* SAVE SETTINGS */}
        <section className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div aria-live="polite">
              {message ? (
                <p
                  className={`text-sm ${
                    messageType === "success"
                      ? "text-green-400"
                      : messageType === "error"
                        ? "text-red-400"
                        : "text-slate-400"
                  }`}
                >
                  {message}
                </p>
              ) : (
                <p className="text-xs text-slate-600">
                  Save your changes before leaving this page.
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={resetSettings}
                disabled={isSaving || isLoading}
                className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                Reset
              </button>

              <button
                type="button"
                onClick={saveSettings}
                disabled={isSaving || isLoading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-300 px-5 py-2.5 text-xs font-semibold text-black shadow-lg shadow-cyan-900/20 transition duration-300 hover:scale-[1.01] hover:shadow-cyan-900/40 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving && (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                )}

                {isSaving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

// =========================
// REUSABLE TOGGLE
// =========================
const SettingToggle = ({
  title,
  description,
  enabled,
  onChange,
}) => (
  <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-white/15 hover:bg-white/[0.04]">
    <div className="min-w-0">
      <h3 className="text-sm font-medium text-white">{title}</h3>

      <p className="mt-1 text-xs leading-5 text-slate-600">
        {description}
      </p>
    </div>

    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={title}
      onClick={() => onChange(!enabled)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition duration-300 ${
        enabled
          ? "bg-gradient-to-r from-cyan-500 to-cyan-300"
          : "bg-white/10"
      }`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-md transition duration-300 ${
          enabled ? "left-6" : "left-1"
        }`}
      />
    </button>
  </div>
);

// =========================
// REUSABLE THEME CARD
// =========================
const ThemeCard = ({
  title,
  description,
  active,
  onClick,
  previewClass,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`group rounded-2xl border p-4 text-left transition duration-300 ${
      active
        ? "border-cyan-500/40 bg-cyan-500/[0.06]"
        : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]"
    }`}
  >
    <div
      className={`h-24 rounded-xl border border-white/10 p-3 ${previewClass}`}
    >
      <div className="flex gap-2">
        <span className="h-3 w-3 rounded-full bg-cyan-400" />
        <span className="h-3 w-3 rounded-full bg-cyan-600" />
        <span className="h-3 w-3 rounded-full bg-slate-500" />
      </div>

      <div className="mt-4 h-2 w-2/3 rounded-full bg-slate-400/40" />
      <div className="mt-2 h-2 w-1/2 rounded-full bg-slate-400/20" />
    </div>

    <div className="mt-4 flex items-center justify-between gap-3">
      <div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>

        <p className="mt-1 text-xs text-slate-600">
          {description}
        </p>
      </div>

      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full border text-xs ${
          active
            ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-400"
            : "border-white/10 text-transparent"
        }`}
      >
        ✓
      </span>
    </div>
  </button>
);

export default ThePostifySettings;
