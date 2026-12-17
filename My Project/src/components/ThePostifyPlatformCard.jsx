
import React from "react";

const ThePostifyPlatformCard = ({
  name,
  description,
  shortName,
}) => {
  return (
    <div className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/30 hover:bg-white/[0.05]">

      {/* Platform Icon */}
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-sm font-bold uppercase text-cyan-300">
        {shortName}
      </div>

      {/* Platform Name */}
      <h3 className="text-lg font-semibold text-white">
        {name}
      </h3>

      {/* Description */}
      <p className="mt-2 text-sm leading-6 text-slate-400">
        {description}
      </p>

      {/* Action */}
      <button className="mt-5 text-sm font-medium text-cyan-300 transition group-hover:text-cyan-200">
        View platform →
      </button>

    </div>
  );
};

export default ThePostifyPlatformCard;
