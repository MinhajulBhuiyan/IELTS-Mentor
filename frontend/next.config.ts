import type { NextConfig } from "next";

// Cache Components / partial prefetching (enabled by the scaffold) are switched off: nearly every screen here
// is interactive and reads browser storage or dynamic route params, so they would need Suspense around everything.
const nextConfig: NextConfig = {};

export default nextConfig;
