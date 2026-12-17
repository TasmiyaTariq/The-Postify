
import React from "react";
import { Link } from "react-router-dom";

const ThePostifyNotFound = () => {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-cyan-950 via-black to-slate-950 px-6 text-white">

      {/* BACKGROUND GLOW */}

      <div className="pointer-events-none absolute -left-20 top-10 h-56 w-56 rounded-full bg-cyan-500/15 blur-3xl" />

      <div className="pointer-events-none absolute -right-20 bottom-10 h-56 w-56 rounded-full bg-cyan-700/15 blur-3xl" />

      <main className="relative w-full max-w-xl text-center">

        {/* LOGO */}

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-cyan-300 to-cyan-600 text-2xl font-black text-black shadow-2xl shadow-cyan-900/30">
          P
        </div>

        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.3em] text-cyan-400">
          The Postify
        </p>

        <h1 className="mt-3 text-7xl font-black tracking-tight text-cyan-300 sm:text-8xl">
          404
        </h1>

        <h2 className="mt-4 text-2xl font-bold text-white">
          Page not found
        </h2>

        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">
          The page you're looking for doesn't exist or may
          have been moved to another workspace.
        </p>

        {/* BUTTONS */}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

          <Link
            to="/dashboard"
            className="rounded-xl bg-gradient-to-r from-cyan-300 to-cyan-600 px-6 py-3 text-sm font-semibold text-black shadow-lg shadow-cyan-900/30 transition duration-300 hover:scale-[1.02]"
          >
            Back to Dashboard
          </Link>

          <Link
            to="/create-post"
            className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 px-6 py-3 text-sm font-medium text-cyan-200 transition hover:border-cyan-400/60 hover:bg-cyan-900/30 hover:text-white"
          >
            Create a Post
          </Link>

        </div>

      </main>
    </div>
  );
};

export default ThePostifyNotFound;
