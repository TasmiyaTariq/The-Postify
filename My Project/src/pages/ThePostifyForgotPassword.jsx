
import React, { useState } from "react";
import { Link } from "react-router-dom";

const ThePostifyForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Please enter your work email.");
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Failed to process password reset request."
        );
      }

      setSuccess(
        data.message ||
          "If an account exists with this email, a password reset link will be sent."
      );

      setEmail("");
    } catch (error) {
      console.error("Forgot password error:", error);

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
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-cyan-950 via-black to-slate-950 px-5 py-10 pt-1 text-white">

      {/* BACKGROUND GLOW */}

      <div className="pointer-events-none absolute -top-10 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-500/20 blur-[130px]" />

      <div className="pointer-events-none absolute -bottom-10 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-cyan-800/25 blur-[130px]" />

      <div className="pointer-events-none absolute left-0 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-cyan-900/20 blur-[120px]" />

      {/* CENTER CONTENT */}

      <div className="relative z-10 flex min-h-screen items-start justify-center px-7 pt-16 pb-8 sm:px-6">

        <div className="w-full max-w-lg">

          {/* CARD */}

          <div
            className="
              rounded-3xl
              border
              border-cyan-500/60
              bg-black
              p-6
              shadow-2xl
              shadow-cyan-950
              transition
              duration-300
              hover:scale-[1.02]
              sm:p-8
            "
          >

            {/* LOGO */}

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

            {/* HEADING */}

            <div className="text-center">

              <p className="mb-2 text-xs font-bold uppercase tracking-[0.3em] text-cyan-300">
                Account Recovery
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-cyan-400 sm:text-4xl">
                Forgot password?
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-300">
                Enter your work email and we'll help you get back into your
                Postify workspace.
              </p>

            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-5"
            >

              {/* EMAIL */}

              <div>

                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-cyan-300"
                >
                  Work Email
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                    setSuccess("");
                  }}
                  placeholder="you@company.com"
                  autoComplete="email"
                  disabled={loading}
                  className={`
                    w-full
                    rounded-xl
                    border
                    bg-white/[0.04]
                    px-4
                    py-3.5
                    text-sm
                    text-white
                    outline-none
                    transition
                    duration-300
                    placeholder:text-slate-500
                    focus:bg-white/[0.06]
                    focus:ring-1
                    disabled:cursor-not-allowed
                    disabled:opacity-60
                    ${
                      error
                        ? "border-red-500/70 focus:border-red-500 focus:ring-red-500"
                        : "border-cyan-500/40 focus:border-cyan-400 focus:ring-cyan-400"
                    }
                  `}
                />

              </div>

              {/* ERROR */}

              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm leading-6 text-red-400">
                  {error}
                </div>
              )}

              {/* SUCCESS */}

              {success && (
                <div className="rounded-xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm leading-6 text-green-400">
                  {success}
                </div>
              )}

              {/* RESET BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="
                  flex
                  w-full
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-gradient-to-r
                  from-cyan-300
                  to-cyan-600
                  px-5
                  py-3.5
                  text-sm
                  font-semibold
                  text-black
                  shadow-lg
                  shadow-cyan-950
                  transition
                  duration-300
                  hover:scale-[1.01]
                  hover:shadow-cyan-800
                  disabled:cursor-not-allowed
                  disabled:opacity-60
                  border
                  border-cyan-400/30
                "
              >

                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                    <span>Sending...</span>
                  </>
                ) : (
                  "Send Reset Link"
                )}

              </button>

            </form>

            {/* BACK TO SIGN IN */}

            <div className="mt-8 text-center">

              <Link
                to="/sign-in"
                className="
                  text-sm
                  font-semibold
                  text-cyan-400
                  transition
                  duration-300
                  hover:text-cyan-200
                "
              >
                ← Back to Sign In
              </Link>

            </div>

            {/* BACK HOME */}

            <div className="mt-5 text-center">

              <Link
                to="/"
                className="
                  text-xs
                  text-cyan-500
                  transition
                  duration-300
                  hover:text-cyan-300
                "
              >
                Back to The Postify
              </Link>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default ThePostifyForgotPassword;
