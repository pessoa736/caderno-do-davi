import type { NextConfig } from "next";

// Termux/Android não tem binário nativo do Turbopack/SWC: scripts usam --webpack (SWC via WASM).
const nextConfig: NextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
