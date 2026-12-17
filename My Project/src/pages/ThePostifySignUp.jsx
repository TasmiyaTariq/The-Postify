
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const ThePostifySignUp = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const isAuthenticated =
      localStorage.getItem("thePostifyAuthenticated") ===
      "true";

    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [agreeTerms, setAgreeTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter a password.");
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must be at least 6 characters long."
      );
      return;
    }

    if (!confirmPassword) {
      setError("Please confirm your password.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!agreeTerms) {
      setError(
        "Please agree to the Terms and Conditions."
      );
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to create account."
        );
      }

      localStorage.setItem(
        "thePostifyAuthenticated",
        "true"
      );

      localStorage.setItem(
        "thePostifyProfile",
        JSON.stringify({
          fullName: data.user.full_name,
          email: data.user.email,
        })
      );

      localStorage.setItem(
        "thePostifyAccount",
        JSON.stringify({
          fullName: data.user.full_name,
          email: data.user.email,
        })
      );

      setSuccess("Account created successfully.");

      setTimeout(() => {
        navigate("/dashboard");
      }, 700);
    } catch (error) {
      console.error("Signup error:", error);

      setError(
        error.message ||
          "Unable to create account. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = () => {
    setError("");
    setSuccess("");
    setIsLoading(true);

    setTimeout(() => {
      localStorage.setItem(
        "thePostifyAuthenticated",
        "true"
      );

      localStorage.setItem(
        "thePostifyProfile",
        JSON.stringify({
          fullName: "Tasmiya Tariq",
          email: "google.user@example.com",
        })
      );

      localStorage.setItem(
        "thePostifyAccount",
        JSON.stringify({
          fullName: "Tasmiya Tariq",
          email: "google.user@example.com",
        })
      );

      setIsLoading(false);
      setSuccess(
        "Google account created successfully."
      );

      setTimeout(() => {
        navigate("/dashboard");
      }, 700);
    }, 1000);
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-r from-cyan-600 via-black to-cyan-300 px-5 py-10 text-white">
      {/* Background glow */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-black/10 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-black/10 blur-3xl" />

      <main className="relative w-full max-w-md">
        {/* Brand */}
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

          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
            Get Started
          </p>

          <h1 className="mt-2 text-3xl font-bold text-cyan-400">
            Create Account
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-400">
            Create your workspace and start managing your
            content.
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-cyan-400 bg-black p-6 shadow-2xl shadow-cyan-400 transition duration-300 hover:scale-[1.02] sm:p-8">
          <form
            onSubmit={handleSubmit}
            className="space-y-5"
          >
            {/* Full Name */}
            <div>
              <label className="mb-2 block text-sm font-medium text-cyan-300">
                Full Name
              </label>

              <input
                type="text"
                value={fullName}
                onChange={(e) =>
                  setFullName(e.target.value)
                }
                placeholder="Full Name"
                autoComplete="name"
                className="w-full rounded-xl border border-cyan-500 bg-black px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-800 focus:ring-3 focus:ring-cyan-900"
              />
            </div>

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
                className="w-full rounded-xl border border-cyan-500 bg-black px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-800 focus:ring-3 focus:ring-cyan-900"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-cyan-300">
                Password
              </label>

              <div className="relative">
                <input
                  type={
                    showPassword ? "text" : "password"
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-cyan-500 bg-black px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-800 focus:ring-3 focus:ring-cyan-900"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs text-slate-500 transition hover:text-cyan-300"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="mb-2 block text-sm font-medium text-cyan-300">
                Confirm Password
              </label>

              <div className="relative">
                <input
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-cyan-500 bg-black px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-800 focus:ring-3 focus:ring-cyan-900"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg px-2 py-1 text-xs text-slate-500 transition hover:text-cyan-300"
                >
                  {showConfirmPassword
                    ? "Hide"
                    : "Show"}
                </button>
              </div>
            </div>

            {/* Terms */}
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) =>
                  setAgreeTerms(e.target.checked)
                }
                className="mt-0.5 h-4 w-4 rounded border-white bg-black accent-cyan-500"
              />

              <span className="text-xs leading-5 text-slate-300">
                I agree to The Postify{" "}
                <span className="font-medium text-cyan-400">
                  Terms and Conditions
                </span>{" "}
                and acknowledge the privacy policy.
              </span>
            </label>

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

            {/* Create Account */}
            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-300 px-5 py-3.5 text-sm font-semibold text-black shadow-lg shadow-cyan-600 transition duration-300 hover:scale-[1.01] hover:shadow-cyan-700 disabled:cursor-not-allowed disabled:opacity-60 border border-black"
            >
              {isLoading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                  <span>Creating Account...</span>
                </>
              ) : (
                "Create Account"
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
          {/* Sign In */}
          <div className="mt-7 text-center">
            <p className="text-sm text-white">
              Already have an account?{" "}
              <Link
                to="/sign-in"
                className="font-semibold text-cyan-400 transition hover:text-cyan-300"
              >
                Sign in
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

export default ThePostifySignUp;
