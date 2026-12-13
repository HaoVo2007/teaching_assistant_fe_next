import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default function config(phase: string): NextConfig {
  if (phase !== PHASE_DEVELOPMENT_SERVER || process.platform !== "linux") return nextConfig;

  // Use polling for both Next.js file watchers when Linux inotify is exhausted.
  const pollIntervalMs = 1000;
  process.env.WATCHPACK_POLLING ??= String(pollIntervalMs);

  return { ...nextConfig, watchOptions: { pollIntervalMs } };
}
