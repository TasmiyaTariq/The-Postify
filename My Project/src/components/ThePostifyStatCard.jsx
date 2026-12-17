
import React from "react";

const ThePostifyStatCard = ({
  title,
  value,
  description,
}) => {
  return (
    <div className="rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-cyan-500/[0.04] to-white/[0.02] p-5 transition duration-300 hover:border-cyan-400/30">
      <p className="text-sm text-slate-400">
        {title}
      </p>

      <h3 className="mt-3 text-3xl font-bold text-white">
        {value}
      </h3>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
};

export default ThePostifyStatCard;
