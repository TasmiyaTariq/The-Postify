
import React from "react";
import { Link } from "react-router-dom";
import ThePostifyNavbar from "../components/ThePostifyNavbar";
import ThePostifyPlatformIcon from "../components/ThePostifyPlatformIcon";

const platforms = [
  {
    name: "LinkedIn",
    style: "bg-[#0A66C2]/10 text-[#0A66C2] border-[#0A66C2]/30",
  },
  {
    name: "Bluesky",
    style: "bg-[#1685FF]/10 text-[#1685FF] border-[#1685FF]/30",
  },
  {
    name: "Telegram",
    style: "bg-[#229ED9]/10 text-[#229ED9] border-[#229ED9]/30",
  },
];

const features = [
  {
    icon: "✦",
    title: "AI-Powered Content",
    text: "Create engaging posts, captions and ideas faster with AI-assisted workflows.",
  },
  {
    icon: "◷",
    title: "Smart Scheduling",
    text: "Plan your content and keep your publishing workflow organized.",
  },
  {
    icon: "▥",
    title: "Content Analytics",
    text: "Understand your content workflow with simple and useful insights.",
  },
  {
    icon: "⚡",
    title: "Multi-Platform Support",
    text: "Manage LinkedIn, Bluesky and Telegram from one workspace.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create",
    text: "Write your idea or use AI assistance to build your next post.",
  },
  {
    number: "02",
    title: "Schedule",
    text: "Choose your platforms and organize your publishing workflow.",
  },
  {
    number: "03",
    title: "Grow",
    text: "Review content performance and improve your strategy.",
  },
];

const platformGrowth = [
  {
    name: "LinkedIn",
    percentage: 78,
    color: "bg-[#0A66C2]",
    text: "text-blue-400",
  },
  {
    name: "Bluesky",
    percentage: 64,
    color: "bg-[#1685FF]",
    text: "text-sky-400",
  },
  {
    name: "Telegram",
    percentage: 52,
    color: "bg-[#229ED9]",
    text: "text-cyan-400",
  },
];

const weeklyGrowth = [25, 38, 32, 55, 48, 75, 95];

const ThePostifyHome = () => {
  return (
    <div className="thepostify-home min-h-screen overflow-x-hidden bg-[#070D14] text-white">

      <ThePostifyNavbar />

      {/* HERO SECTION */}
      <section className="relative isolate min-h-screen overflow-hidden bg-[#070D14] pt-20">

        {/* Background Glow */}
        <div className="absolute left-0 top-20 -z-10 h-96 w-96 rounded-full bg-cyan-500/[0.08] blur-[130px]" />

        <div className="absolute right-0 top-32 -z-10 h-96 w-96 rounded-full bg-blue-500/[0.08] blur-[130px]" />

        <div className="mx-auto grid min-h-[calc(100vh-80px)] max-w-7xl items-center gap-16 px-6 py-16 sm:px-8 lg:grid-cols-2 lg:px-10">

          {/* LEFT CONTENT */}
          <div className="max-w-xl lg:-translate-y-25">

            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-4 py-2 text-xs font-medium text-slate-200">
              <span className="text-cyan-300">✦</span>
              AI-Powered Social Media Management
            </div>

            <h1 className="text-5xl font-black leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Create.
              <br />
              Schedule.
              <br />

              <span className="bg-gradient-to-r from-cyan-200 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Grow.
              </span>
            </h1>

            <h2 className="mt-5 text-3xl font-bold text-white sm:text-4xl">
              All in One Place.
            </h2>

            <p className="mt-7 max-w-lg text-base leading-8 text-slate-400 sm:text-lg">
              The Postify helps you create engaging content,
              manage multiple platforms, organize your
              publishing workflow and understand your content
              performance — all from one powerful workspace.
            </p>

            {/* GET STARTED */}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">

              <Link
                to="/sign-up"
                className="group inline-flex items-center justify-center gap-3 rounded-2xl border border-cyan-300/20 bg-gradient-to-r from-cyan-400 to-cyan-300 px-7 py-4 text-sm font-bold text-[#06111A] shadow-xl shadow-cyan-950/30 transition duration-300 hover:-translate-y-1"
              >
                Get Started

                <span className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>

            </div>

            {/* CONNECTED PLATFORMS */}
            <div className="mt-10 flex flex-wrap gap-3">

              {platforms.map((platform) => (
                <div
                  key={platform.name}
                  className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0B1722] px-4 py-3 backdrop-blur-md transition duration-300 hover:border-cyan-400/30"
                >

                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border ${platform.style}`}
                  >
                    <ThePostifyPlatformIcon
                      platform={platform.name}
                      size={18}
                    />
                  </span>

                  <span className="text-xs font-semibold text-slate-300">
                    {platform.name}
                  </span>

                </div>
              ))}

            </div>

            <p className="mt-4 text-xs text-cyan-300/80">
              Manage 3 platforms from one workspace.
            </p>

          </div>

          {/* RIGHT ANALYTICS DASHBOARD */}
          <div className="relative">

            <div className="absolute -inset-6 rounded-[2rem] bg-cyan-400/[0.08] blur-3xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-cyan-400/20 bg-gradient-to-br from-[#101F2D] to-[#080F19] p-5 shadow-2xl sm:p-7">

              {/* DASHBOARD HEADER */}
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-5">

                <div>
                  <p className="text-xs font-medium tracking-wider text-cyan-300">
                    THE POSTIFY ANALYTICS
                  </p>

                  <h3 className="mt-2 text-xl font-bold text-white">
                    Performance Overview
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Sample platform growth insights
                  </p>
                </div>

                <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/[0.08] px-3 py-2 text-xs font-semibold text-cyan-300">
                  ✦ Insights
                </div>

              </div>

              {/* OVERALL GROWTH */}
              <div className="mt-6 rounded-2xl border border-cyan-400/15 bg-gradient-to-r from-cyan-400/[0.10] to-blue-500/[0.05] p-5">

                <p className="text-xs text-slate-400">
                  Overall Growth
                </p>

                <div className="mt-2 flex items-end justify-between">

                  <h2 className="text-4xl font-black text-white">
                    +68.4%
                  </h2>

                  <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                    ↗ Growth
                  </span>

                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Illustrative performance metrics
                </p>

              </div>

              {/* PLATFORM PERFORMANCE */}
              <div className="mt-7">

                <div className="mb-5 flex items-center justify-between">

                  <h4 className="text-sm font-semibold text-white">
                    Platform Performance
                  </h4>

                  <span className="text-[10px] tracking-wider text-slate-500">
                    DEMO DATA
                  </span>

                </div>

                {platformGrowth.map((item) => (
                  <div key={item.name} className="mb-5">

                    <div className="mb-2 flex items-center justify-between">

                      <span className="text-xs font-medium text-slate-300">
                        {item.name}
                      </span>

                      <span className={`text-sm font-bold ${item.text}`}>
                        +{item.percentage}%
                      </span>

                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-white/[0.07]">

                      <div
                        className={`h-full rounded-full ${item.color} transition-all duration-1000`}
                        style={{ width: `${item.percentage}%` }}
                      />

                    </div>

                  </div>
                ))}

              </div>

              {/* WEEKLY GROWTH GRAPH */}
              <div className="mt-8 rounded-2xl border border-white/[0.07] bg-[#080F19]/80 p-5">

                <div className="flex items-center justify-between">

                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      Weekly Growth
                    </h4>

                    <p className="mt-1 text-[10px] text-slate-500">
                      Illustrative engagement trend
                    </p>
                  </div>

                  <span className="text-lg text-cyan-300">
                    ↗
                  </span>

                </div>

                <div className="relative mt-6 flex h-36 items-end justify-between gap-3">

                  {weeklyGrowth.map((height, index) => (
                    <div
                      key={index}
                      className="flex h-full flex-1 flex-col justify-end"
                    >

                      <div
                        className="w-full rounded-t-lg bg-gradient-to-t from-cyan-600 to-cyan-300 transition-all duration-500 hover:opacity-70"
                        style={{ height: `${height}%` }}
                      />

                    </div>
                  ))}

                </div>

                <div className="mt-3 flex justify-between text-[10px] text-slate-500">

                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (day) => (
                      <span key={day}>{day}</span>
                    )
                  )}

                </div>

              </div>

              {/* BOTTOM STATS */}
              <div className="mt-5 grid grid-cols-3 gap-3">

                {[
                  { label: "Platforms", value: "03" },
                  { label: "Growth", value: "68.4%" },
                  { label: "Insights", value: "AI" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-center"
                  >

                    <p className="text-lg font-bold text-white">
                      {stat.value}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                      {stat.label}
                    </p>

                  </div>
                ))}

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* AI STUDIO */}
      <section
        id="ai-studio"
        className="relative border-t border-white/[0.07] bg-[#09131D] py-24"
      >

        <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-400/[0.07] blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">

          <div className="grid items-center gap-14 lg:grid-cols-2">

            <div>

              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
                AI Studio
              </span>

              <h2 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
                Turn simple ideas into{" "}
                <span className="bg-gradient-to-r from-cyan-200 to-cyan-400 bg-clip-text text-transparent">
                  powerful content.
                </span>
              </h2>

              <p className="mt-6 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                Build content faster with an intuitive AI-assisted
                workflow designed for creators, professionals and
                growing brands.
              </p>

              <div className="mt-8 space-y-4">

                {[
                  "Generate content ideas",
                  "Choose your preferred tone",
                  "Create platform-ready copy",
                  "Edit before publishing",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 text-sm text-slate-300"
                  >

                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-cyan-400/15 bg-cyan-400/[0.08] text-cyan-300">
                      ✓
                    </span>

                    {item}

                  </div>
                ))}

              </div>

            </div>

            {/* AI PREVIEW CARD */}
            <div className="relative">

              <div className="absolute -inset-6 rounded-[2rem] bg-cyan-400/[0.07] blur-3xl" />

              <div className="relative overflow-hidden rounded-3xl border border-cyan-400/15 bg-[#0B1722] p-5 shadow-2xl transition duration-300 hover:scale-[1.01]">

                <div className="rounded-2xl border border-white/[0.07] bg-[#070F18] p-5">

                  <div className="flex items-center justify-between">

                    <div>
                      <p className="text-xs text-slate-500">
                        AI Studio
                      </p>

                      <h3 className="mt-1 text-lg font-semibold text-white">
                        Create your next post
                      </h3>
                    </div>

                    <div className="rounded-xl border border-cyan-400/15 bg-cyan-400/[0.08] px-3 py-2 text-xs text-cyan-300">
                      AI Ready
                    </div>

                  </div>

                  <div className="mt-6 rounded-2xl border border-cyan-400/15 bg-cyan-400/[0.04] p-4">

                    <p className="text-xs text-cyan-300">
                      Prompt
                    </p>

                    <p className="mt-2 text-sm leading-6 text-slate-300">
                      Create a professional LinkedIn post about
                      building a consistent content strategy.
                    </p>

                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3">

                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">

                      <p className="text-[10px] uppercase tracking-wider text-cyan-300">
                        Tone
                      </p>

                      <p className="mt-1 text-xs text-white">
                        Professional
                      </p>

                    </div>

                    <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">

                      <p className="text-[10px] uppercase tracking-wider text-cyan-300">
                        Length
                      </p>

                      <p className="mt-1 text-xs text-white">
                        Medium
                      </p>

                    </div>

                  </div>

                  <div className="mt-4 rounded-xl border border-cyan-300/20 bg-gradient-to-r from-cyan-400 to-cyan-300 px-4 py-3 text-center text-xs font-bold text-[#06111A]">
                    Generate Content
                  </div>

                </div>

              </div>

            </div>

          </div>

        </div>
      </section>

      {/* PLATFORMS */}
      <section
        id="platforms"
        className="border-t border-white/[0.07] bg-[#070D14] py-24"
      >

        <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">

          <div className="mx-auto max-w-2xl text-center">

            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
              Platforms
            </span>

            <h2 className="mt-4 text-4xl font-bold sm:text-5xl">
              One workspace.
              <br />

              <span className="bg-gradient-to-r from-cyan-200 to-cyan-400 bg-clip-text text-transparent">
                Three platforms.
              </span>
            </h2>

            <p className="mt-5 text-sm leading-7 text-slate-400 sm:text-base">
              Keep your content workflow organized across the
              platforms you use most.
            </p>

          </div>

          <div className="mx-auto mt-14 grid max-w-4xl gap-5 sm:grid-cols-2 lg:grid-cols-3">

            {platforms.map((platform) => (
              <div
                key={platform.name}
                className="group rounded-3xl border border-white/[0.07] bg-[#0B1520] p-7 text-center transition duration-300 hover:-translate-y-2 hover:border-cyan-400/30 hover:bg-[#0D1B27]"
              >

                <div
                  className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border ${platform.style}`}
                >
                  <ThePostifyPlatformIcon
                    platform={platform.name}
                    size={30}
                  />
                </div>

                <h3 className="mt-5 text-lg font-semibold">
                  {platform.name}
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Create and manage your content workflow.
                </p>

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section className="border-y border-white/[0.07] bg-[#09131D] py-16">

        <div className="mx-auto grid max-w-7xl gap-0 px-6 sm:px-8 md:grid-cols-2 lg:grid-cols-4 lg:px-10">

          {features.map((feature, index) => (
            <div
              key={feature.title}
              className={`px-6 py-6 text-center ${
                index !== features.length - 1
                  ? "lg:border-r lg:border-cyan-400/10"
                  : ""
              }`}
            >

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-cyan-400/10 bg-cyan-400/[0.07] text-cyan-300">

                <span className="text-xl">
                  {feature.icon}
                </span>

              </div>

              <h3 className="mt-5 text-lg font-semibold">
                {feature.title}
              </h3>

              <p className="mx-auto mt-3 max-w-xs text-xs leading-6 text-slate-500">
                {feature.text}
              </p>

            </div>
          ))}

        </div>

      </section>

      {/* HOW IT WORKS */}
      <section
        id="how-it-works"
        className="border-t border-white/[0.07] bg-[#070D14] py-24"
      >

        <div className="mx-auto max-w-7xl px-6 sm:px-8 lg:px-10">

          <div className="max-w-2xl">

            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
              How It Works
            </span>

            <h2 className="mt-4 text-4xl font-bold sm:text-5xl">
              Simple workflow.
              <br />

              <span className="text-slate-400">
                Powerful results.
              </span>
            </h2>

          </div>

          <div className="mt-14 grid gap-5 lg:grid-cols-3">

            {steps.map((step) => (
              <div
                key={step.number}
                className="rounded-3xl border border-white/[0.07] bg-[#0B1520] p-7 transition duration-300 hover:-translate-y-1 hover:border-cyan-400/25 hover:bg-[#0D1B27]"
              >

                <span className="text-sm font-bold text-cyan-300">
                  {step.number}
                </span>

                <h3 className="mt-8 text-2xl font-bold">
                  {step.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-slate-400">
                  {step.text}
                </p>

              </div>
            ))}

          </div>

        </div>
      </section>

      {/* ABOUT */}
      <section
        id="about"
        className="border-t border-white/[0.07] bg-[#09131D] py-24"
      >

        <div className="mx-auto max-w-5xl px-6 text-center sm:px-8">

          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
            About The Postify
          </span>

          <h2 className="mt-4 text-4xl font-bold sm:text-5xl">
            Your content deserves a better workspace.
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-sm leading-8 text-slate-400 sm:text-base">
            The Postify is designed as a unified content workspace
            where ideas, posts, scheduling, platforms and insights
            can live together instead of being scattered across
            different tools.
          </p>

        </div>

      </section>

      {/* CONTACT */}
      <section
        id="contact"
        className="border-t border-white/[0.07] bg-[#070D14] py-24"
      >

        <div className="mx-auto max-w-5xl px-6 sm:px-8">

          <div className="rounded-[2rem] border border-cyan-400/15 bg-gradient-to-br from-cyan-400/[0.07] via-[#0B1520] to-[#070D14] p-8 text-center shadow-2xl shadow-cyan-950/10 sm:p-12">

            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">
              Contact
            </span>

            <h2 className="mt-4 text-4xl font-bold sm:text-5xl">
              Ready to create better content?
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
              Start building your content workflow with The
              Postify.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

              <Link
                to="/sign-up"
                className="rounded-2xl border border-cyan-300/20 bg-gradient-to-r from-cyan-400 to-cyan-300 px-7 py-4 text-sm font-bold text-[#06111A] transition hover:-translate-y-1"
              >
                Get Started
              </Link>

              <a
                href="mailto:hello@thepostify.com"
                className="rounded-2xl border border-cyan-400/20 bg-[#07131D] px-7 py-4 text-sm font-semibold text-white transition hover:border-cyan-300/40 hover:bg-[#0C1C28]"
              >
                Contact Us
              </a>

            </div>

          </div>

        </div>

      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.07] bg-[#050A10] py-8">

        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">

          <div>

            <p className="text-sm font-bold">
              The{" "}
              <span className="text-cyan-300">
                Postify
              </span>
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Create. Schedule. Grow.
            </p>

          </div>

          <p className="text-xs text-slate-500">
            © 2026 The Postify. All rights reserved.
          </p>

        </div>

      </footer>

    </div>
  );
};

export default ThePostifyHome;
888888