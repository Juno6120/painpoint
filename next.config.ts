import type { NextConfig } from "next";

// We use 'any' here specifically to bypass the strict type check
// for 'appIsrStatus' which exists in the engine but not the TS definition.
const nextConfig: any = {
  devIndicators: {
    appIsrStatus: false,
    buildActivity: false,
  },
};

export default nextConfig;
