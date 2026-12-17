
import React, { useEffect, useMemo, useState } from "react";
import ThePostifyPageHeader from "../components/ThePostifyPageHeader";

const API_URL = "http://localhost:5000/api/notifications";

const ThePostifyNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("All");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Get JWT token for the logged-in account.
  const getAuthHeaders = () => {
    const token = localStorage.getItem("thePostifyToken");

    if (!token) {
      throw new Error("Please sign in again to view notifications.");
    }

    return {
      Authorization: `Bearer ${token}`,
    };
  };

  // Handle API responses safely.
  const readResponse = async (response) => {
    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      throw new Error(
        data.message || "Your session has expired. Please sign in again."
      );
    }

    if (!response.ok) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  };

  // FETCH NOTIFICATIONS
  const fetchNotifications = async () => {
    try {
      setIsLoading(true);
      setError("");

      const response = await fetch(API_URL, {
        headers: getAuthHeaders(),
      });

      const data = await readResponse(response);

      // Backend GET route returns an array directly.
      setNotifications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch notifications error:", error);
      setError(error.message || "Unable to load notifications.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  // COUNTS
  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const readCount = notifications.filter(
    (notification) => Boolean(notification.read)
  ).length;

  // FILTER
  const filteredNotifications = useMemo(() => {
    if (filter === "Unread") {
      return notifications.filter(
        (notification) => !notification.read
      );
    }

    if (filter === "Read") {
      return notifications.filter(
        (notification) => Boolean(notification.read)
      );
    }

    return notifications;
  }, [notifications, filter]);

  // MARK ONE AS READ
  const markAsRead = async (id) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}/read`, {
        method: "PUT",
        headers: getAuthHeaders(),
      });

      await readResponse(response);

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? { ...notification, read: 1 }
            : notification
        )
      );
    } catch (error) {
      console.error("Mark notification as read error:", error);
      setError(error.message || "Unable to mark notification as read.");
    }
  };

  // MARK ALL AS READ
  const markAllAsRead = async () => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/read-all`, {
        method: "PUT",
        headers: getAuthHeaders(),
      });

      await readResponse(response);

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          read: 1,
        }))
      );
    } catch (error) {
      console.error("Mark all notifications read error:", error);
      setError(error.message || "Unable to update notifications.");
    }
  };

  // DELETE ONE NOTIFICATION
  const deleteNotification = async (id) => {
    try {
      setError("");

      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      await readResponse(response);

      setNotifications((current) =>
        current.filter((notification) => notification.id !== id)
      );
    } catch (error) {
      console.error("Delete notification error:", error);
      setError(error.message || "Unable to delete notification.");
    }
  };

  // DELETE ALL NOTIFICATIONS FOR THIS ACCOUNT
  const clearAllNotifications = async () => {
    if (!window.confirm("Delete all notifications for your account?")) {
      return;
    }

    try {
      setError("");

      const response = await fetch(API_URL, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      await readResponse(response);
      setNotifications([]);
    } catch (error) {
      console.error("Clear notifications error:", error);
      setError(error.message || "Unable to clear notifications.");
    }
  };

  // ICON
  const getIcon = (type) => {
    if (type === "schedule") return "◷";
    if (type === "platform") return "◎";
    if (type === "content") return "✦";
    return "!";
  };

  // ICON STYLE
  const getIconStyle = (type) => {
    if (type === "schedule") {
      return "bg-cyan-500/10 text-cyan-400 border-cyan-500/10";
    }

    if (type === "platform") {
      return "bg-sky-500/10 text-sky-400 border-sky-500/10";
    }

    return "bg-cyan-400/10 text-cyan-300 border-cyan-400/10";
  };

  // FORMAT DATE
  const formatNotificationTime = (createdAt) => {
    if (!createdAt) return "Just now";

    const normalizedDate = createdAt.includes("T")
      ? createdAt
      : createdAt.replace(" ", "T");

    const date = new Date(normalizedDate);

    if (Number.isNaN(date.getTime())) return createdAt;

    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

    if (seconds < 60) return "Just now";

    const minutes = Math.floor(seconds / 60);

    if (minutes < 60) {
      return `${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
    }

    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
      return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
    }

    const days = Math.floor(hours / 24);

    if (days < 7) {
      return `${days} ${days === 1 ? "day" : "days"} ago`;
    }

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <ThePostifyPageHeader
        eyebrow="Workspace"
        title="Notifications"
        description="Stay updated with your content activity, scheduled posts and workspace changes."
        actionText="+ Create Post"
        actionLink="/create-post"
        secondaryText="Dashboard"
        secondaryLink="/dashboard"
      />

      <main className="mx-auto max-w-7xl px-5 py-8 sm:px-6">
        {/* Stats */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition duration-300 hover:border-cyan-500/30 hover:bg-white/[0.05]">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
              Total
            </p>
            <div className="mt-3 flex items-end justify-between">
              <h2 className="text-3xl font-bold text-white">
                {notifications.length}
              </h2>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                !
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/[0.08] to-white/[0.02] p-5 transition duration-300 hover:border-cyan-400/30">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
              Unread
            </p>
            <div className="mt-3 flex items-end justify-between">
              <h2 className="text-3xl font-bold text-cyan-400">
                {unreadCount}
              </h2>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
                ●
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-green-500/10 bg-gradient-to-br from-green-500/[0.06] to-white/[0.02] p-5 transition duration-300 hover:border-green-500/20">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
              Read
            </p>
            <div className="mt-3 flex items-end justify-between">
              <h2 className="text-3xl font-bold text-green-400">
                {readCount}
              </h2>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
                ✓
              </span>
            </div>
          </div>
        </section>

        {/* Controls */}
        <section className="mt-8 flex flex-col gap-4 rounded-2xl border border-cyan-500/10 bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {["All", "Unread", "Read"].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition duration-300 ${
                  filter === item
                    ? "bg-gradient-to-r from-cyan-300 to-cyan-600 text-black shadow-lg shadow-cyan-900/30"
                    : "border border-white/10 bg-white/[0.03] text-slate-400 hover:border-cyan-500/30 hover:bg-cyan-500/[0.05] hover:text-white"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
              className="rounded-xl border border-cyan-500/20 bg-cyan-500/[0.04] px-4 py-2.5 text-xs font-medium text-cyan-300 transition hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Mark all as read
            </button>

            <button
              type="button"
              onClick={clearAllNotifications}
              disabled={notifications.length === 0}
              className="rounded-xl border border-red-500/10 bg-red-500/5 px-4 py-2.5 text-xs font-medium text-red-400 transition hover:border-red-500/20 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Clear all
            </button>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Loading and notification list */}
        {isLoading ? (
          <section className="mt-6">
            <div className="rounded-3xl border border-cyan-500/10 bg-white/[0.02] px-6 py-16 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/10 border-t-cyan-400" />
              <p className="mt-5 text-sm text-slate-500">
                Loading notifications...
              </p>
            </div>
          </section>
        ) : (
          <section className="mt-6">
            {filteredNotifications.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-cyan-500/20 bg-white/[0.02] px-6 py-16 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-xl text-cyan-400">
                  ✓
                </div>
                <h2 className="mt-5 text-lg font-semibold text-white">
                  No notifications found
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                  {filter === "Unread"
                    ? "You are all caught up. There are no unread notifications."
                    : filter === "Read"
                    ? "There are no read notifications yet."
                    : "Your notification center is currently empty."}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredNotifications.map((notification) => (
                  <article
                    key={notification.id}
                    className={`group rounded-2xl border p-4 transition duration-300 sm:p-5 ${
                      notification.read
                        ? "border-white/10 bg-white/[0.02] hover:border-cyan-500/20 hover:bg-white/[0.04]"
                        : "border-cyan-500/20 bg-gradient-to-r from-cyan-500/[0.07] to-cyan-900/[0.04] hover:border-cyan-400/30"
                    }`}
                  >
                    <div className="flex gap-4">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-base ${getIconStyle(
                          notification.type
                        )}`}
                      >
                        {getIcon(notification.type)}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-semibold text-white">
                                {notification.title}
                              </h3>
                              {!notification.read && (
                                <span className="rounded-full bg-cyan-500 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-black">
                                  New
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {formatNotificationTime(notification.created_at)}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => deleteNotification(notification.id)}
                            className="self-start rounded-lg px-2.5 py-1.5 text-xs text-slate-500 transition hover:bg-red-500/10 hover:text-red-400"
                          >
                            Delete
                          </button>
                        </div>

                        <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-400">
                          {notification.message}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2">
                          {!notification.read ? (
                            <button
                              type="button"
                              onClick={() => markAsRead(notification.id)}
                              className="rounded-lg border border-cyan-500/20 bg-cyan-500/[0.04] px-3 py-2 text-[11px] font-medium text-cyan-300 transition hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:text-cyan-200"
                            >
                              Mark as read
                            </button>
                          ) : (
                            <span className="rounded-lg bg-green-500/10 px-3 py-2 text-[11px] font-medium text-green-400">
                              Read
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Bottom Info */}
        <section className="mt-8 rounded-2xl border border-cyan-500/20 bg-gradient-to-r from-cyan-500/[0.06] to-cyan-900/[0.05] p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300/20 to-cyan-700/20 text-cyan-300">
              ✨
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">
                Keep your workspace organized
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-500">
                Notifications are stored in SQLite and loaded securely for
                your signed-in account.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ThePostifyNotifications;
