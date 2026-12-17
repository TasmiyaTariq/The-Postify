
import React from "react";
import { Link } from "react-router-dom";

const ThePostifyPageHeader = ({
  eyebrow = "Workspace",
  title = "The Postify",
  description = "",
  actionText,
  actionLink,
  secondaryText,
  secondaryLink,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-cyan-400/20 bg-black/90 px-5 py-4 backdrop-blur-xl sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        {/* Left */}
        <div className="min-w-0">
          <Link
            to="/dashboard"
            className="text-lg font-bold text-white transition hover:text-cyan-300 sm:text-xl"
          >
            The Postify
          </Link>

          <div className="mt-1 flex items-center gap-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-400">
              {eyebrow}
            </span>

            <span className="text-slate-700">•</span>

            <span className="truncate text-xs text-slate-500">
              {title}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2">
          {secondaryText && secondaryLink && (
            <Link
              to={secondaryLink}
              className="hidden rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:border-cyan-400/30 hover:bg-cyan-400/10 hover:text-cyan-300 sm:block"
            >
              {secondaryText}
            </Link>
          )}

          {actionText && actionLink && (
            <Link
              to={actionLink}
              className="rounded-xl bg-gradient-to-r from-cyan-400 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-black shadow-lg shadow-cyan-500/20 transition duration-300 hover:scale-[1.02] hover:shadow-cyan-500/40 sm:px-5 sm:text-sm"
            >
              {actionText}
            </Link>
          )}
        </div>
      </div>

      {description && (
        <div className="mx-auto mt-3 max-w-7xl">
          <p className="max-w-2xl text-xs leading-5 text-slate-600">
            {description}
          </p>
        </div>
      )}
    </header>
  );
};

export default ThePostifyPageHeader;
