
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const ThePostifySignIn = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Check if already authenticated
  useEffect(() => {
    const isAuthenticated =
      localStorage.getItem("thePostifyAuthenticated") === "true";

    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  // Login
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Validation
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Invalid email or password."
        );
      }

      // Authentication
      localStorage.setItem(
        "thePostifyAuthenticated",
        "true"
      );

      // Save token if backend sends one
      if (data.token) {
        localStorage.setItem(
          "thePostifyToken",
          data.token
        );
      }

      // Save user profile
      const user = data.user || {};

      localStorage.setItem(
        "thePostifyProfile",
        JSON.stringify({
          fullName:
            user.full_name ||
            user.fullName ||
            user.name ||
            "The Postify User",
          email:
            user.email ||
            email.trim(),
        })
      );

      localStorage.setItem(
        "thePostifyAccount",
        JSON.stringify({
          fullName:
            user.full_name ||
            user.fullName ||
            user.name ||
            "The Postify User",
          email:
            user.email ||
            email.trim(),
        })
      );

      // Remember me
      localStorage.setItem(
        "thePostifyRememberMe",
        rememberMe ? "true" : "false"
      );

      setIsLoading(false);
      setSuccess("Sign in successful.");

      // Go to dashboard
      setTimeout(() => {
        navigate("/dashboard");
      }, 600);
    } catch (error) {
      setIsLoading(false);

      if (
        error.message === "Failed to fetch"
      ) {
        setError(
          "Unable to connect to the server. Please make sure the backend is running."
        );
      } else {
        setError(
          error.message || "Login failed. Please try again."
        );
      }
    }
  };

  // Google Sign In
  const handleGoogleSignIn = () => {
    setError("");
    setSuccess("");

    setError(
      "Google Sign In is not connected yet. Please use your email and password."
    );
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-r from-cyan-600 via-black to-cyan-300 px-5 py-10 text-white">
      {/* Background Glow */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-black/20 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-black/10 blur-3xl" />

      {/* Main Card */}
      <main className="relative w-full max-w-md">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-cyan-300 text-lg font-black text-black shadow-lg shadow-cyan-900">
              P
            </div>

            <span className="text-xl font-bold text-white">
              The Postify
            </span>
          </Link>

          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em]">
            Welcome to sign in
          </p>

          <h1 className="mt-2 text-3xl font-bold text-cyan-400">
            Sign In
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-300">
            Sign in to manage your content workspace.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-cyan-500 bg-black p-6 shadow-2xl shadow-cyan-400 transition duration-300 hover:scale-[1.02] sm:p-8">
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-medium text-cyan-300">
                Work Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="you@example.com"
                autoComplete="email"
                disabled={isLoading}
                className="w-full rounded-xl border border-cyan-500 bg-black px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-800 focus:ring-3 focus:ring-cyan-900 disabled:opacity-60"
              />
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="block text-sm font-medium text-cyan-300">
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-cyan-400 transition hover:text-cyan-300"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={isLoading}
                  className="w-full rounded-xl border border-cyan-600 bg-black px-4 py-3.5 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-600 focus:ring-1 focus:ring-cyan-600 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  disabled={isLoading}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs text-slate-500 transition hover:text-cyan-300"
                >
                  {showPassword
                    ? "Hide"
                    : "Show"}
                </button>
              </div>
            </div>

            {/* Remember Me */}
            <div className="flex items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) =>
                    setRememberMe(
                      e.target.checked
                    )
                  }
                  disabled={isLoading}
                  className="h-4 w-4 rounded border-white/20 bg-black accent-cyan-500"
                />

                <span className="text-xs text-cyan-400">
                  Remember me
                </span>
              </label>

              <span className="text-xs text-cyan-500">
                Secure workspace
              </span>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3">
                <p className="text-xs leading-5 text-red-400">
                  {error}
                </p>
              </div>
            )}

            {/* Success */}
            {success && (
              <div className="rounded-xl border border-green-500/20 bg-green-500/[0.06] px-4 py-3">
                <p className="text-xs leading-5 text-green-400">
                  {success}
                </p>
              </div>
            )}

            {/* Sign In */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-300 px-5 py-3.5 text-sm font-semibold text-black shadow-lg shadow-cyan-600 transition duration-300 hover:scale-[1.01] hover:shadow-cyan-700 disabled:cursor-not-allowed disabled:opacity-60 border border-black"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />

                  <span>
                    Signing In...
                  </span>
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white" />

            <span className="text-xs text-cyan-400">
              OR
            </span>

            <div className="h-px flex-1 bg-white" />
          </div>

          

          {/* Sign Up */}
          <div className="mt-7 text-center">
            <p className="text-sm text-white">
              Don't have an account?{" "}

              <Link
                to="/sign-up"
                className="font-semibold text-cyan-400 transition hover:text-cyan-300"
              >
                Sign up
              </Link>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 text-center">
          <Link
            to="/"
            className="text-l text-cyan-400 transition hover:text-cyan-300"
          >
            ← Back to The Postify
          </Link>
        </div>
      </main>
    </div>
  );
};

export default ThePostifySignIn;
