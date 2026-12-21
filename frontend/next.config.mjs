import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const cloudflare = process.env.CLOUDFLARE_BUILD === "1";

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: __dirname,
  // The two filesystem-backed route.ts handlers are exported by build-cloudflare.mjs.
  ...(cloudflare ? { pageExtensions: ['tsx', 'jsx', 'js'] } : {}),
  output: cloudflare ? "export" : process.env.DOCKER_BUILD ? "standalone" : undefined,
  reactStrictMode: true,
  transpilePackages: ["three"],
  images: {
    unoptimized: cloudflare,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
      },
    ],
  },
  rewrites: cloudflare ? undefined : async function rewrites() {
    return [
      // Serve the standalone template outside the app's shared navbar and CSS.
      { source: "/", destination: "/gradia/index.html" },
      {
        source: "/api/:path*",
        destination: "http://127.0.0.1:8000/api/:path*",
      },
      {
        source: "/media/:path*",
        destination: "http://127.0.0.1:8000/media/:path*",
      },
    ];
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.(glb|gltf|bin)$/,
      type: "asset/resource",
    });
    return config;
  },
};

export default nextConfig;
