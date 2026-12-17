
import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

const ThePostifyResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!token) {
      setError(
        "This password reset link is invalid or incomplete."
      );
      return;
    }

    if (!password) {
      setError("Please enter your new password.");
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must be at least 6 characters long."
      );
      return;
    }

    if (!confirmPassword) {
      setError("Please confirm your new password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Unable to reset your password."
        );
      }

      setSuccess(
        "Your password has been reset successfully. Redirecting to Sign In..."
      );

      setPassword("");
      setConfirmPassword("");

      setTimeout(() => {
        navigate("/sign-in");
      }, 1800);
    } catch (error) {
      console.error(
        "Reset password error:",
        error
      );

      if (error.message === "Failed to fetch") {
        setError(
          "Unable to connect to the server. Please make sure the backend is running."
        );
      } else {
        setError(
          error.message ||
            "Something went wrong. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-cyan-950 via-black to-slate-950 px-5 py-10 text-white">

      {/* Background Glow */}

      <div className="pointer-events-none absolute -top-20 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-500/20 blur-[130px]" />

      <div className="pointer-events-none absolute -bottom-20 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-800/25 blur-[130px]" />

      <div className="pointer-events-none absolute left-0 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-cyan-900/20 blur-[120px]" />

      {/* Main Content */}

      <main className="relative z-10 w-full max-w-lg">

        {/* Card */}

        <div className="rounded-3xl border border-cyan-500/60 bg-black p-6 shadow-2xl shadow-cyan-950 transition duration-300 hover:scale-[1.02] sm:p-8">

          {/* Logo */}

          <Link
            to="/"
            className="mx-auto mb-8 flex w-fit items-center gap-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 to-cyan-600 text-lg font-black text-black shadow-lg shadow-cyan-900">
              P
            </div>

            <div>
              <p className="text-lg font-bold">
                The Postify
              </p>

              <p className="text-xs text-cyan-400">
                Social Media Workspace
              </p>
            </div>
          </Link>

          {/* Heading */}

          <div className="text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-cyan-300">
              Account Recovery
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-cyan-400 sm:text-4xl">
              Reset Password
            </h1>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-300">
              Create a new secure password for your
              Postify workspace.
            </p>
          </div>

          {/* Form */}

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
          >

            {/* New Password */}

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-cyan-300"
              >
                New Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError("");
                    setSuccess("");
                  }}
                  placeholder="Enter your new password"
                  autoComplete="new-password"
                  disabled={loading}
                  className="w-full rounded-xl border border-white/20 bg-white/[0.04] px-4 py-3.5 pr-16 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:bg-white/[0.06] focus:ring-1 focus:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs text-cyan-400 transition hover:text-cyan-200 disabled:opacity-50"
                >
                  {showPassword
                    ? "Hide"
                    : "Show"}
                </button>
              </div>
            </div>

            {/* Confirm Password */}

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-cyan-300"
              >
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(
                      e.target.value
                    );
                    setError("");
                    setSuccess("");
                  }}
                  placeholder="Confirm your new password"
                  autoComplete="new-password"
                  disabled={loading}
                  className="w-full rounded-xl border border-white/20 bg-white/[0.04] px-4 py-3.5 pr-16 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:bg-white/[0.06] focus:ring-1 focus:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                  disabled={loading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs text-cyan-400 transition hover:text-cyan-200 disabled:opacity-50"
                >
                  {showConfirmPassword
                    ? "Hide"
                    : "Show"}
                </button>
              </div>
            </div>

            {/* Error */}

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-400">
                {error}
              </div>
            )}

            {/* Success */}

            {success && (
              <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm leading-6 text-green-400">
                {success}
              </div>
            )}

            {/* Submit */}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/30 bg-gradient-to-r from-cyan-300 to-cyan-600 px-5 py-3.5 text-sm font-semibold text-black shadow-lg shadow-cyan-950 transition duration-300 hover:scale-[1.01] hover:shadow-cyan-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                  <span>Updating...</span>
                </>
              ) : (
                "Reset Password"
              )}
            </button>
          </form>

          {/* Back */}

          <div className="mt-8 text-center">
            <Link
              to="/sign-in"
              className="text-sm font-semibold text-cyan-400 transition duration-300 hover:text-cyan-200"
            >
              ← Back to Sign In
            </Link>
          </div>

          <div className="mt-5 text-center">
            <Link
              to="/"
              className="text-xs text-cyan-500 transition duration-300 hover:text-cyan-300"
            >
              Back to The Postify
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
};

export default ThePostifyResetPassword;
