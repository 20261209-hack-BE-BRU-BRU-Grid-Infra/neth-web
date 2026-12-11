import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  reactCompiler: true,
  transpilePackages: [
    "neth-web-ui-components",
    "neth-web-ui-chat",
    "neth-web-ui-canvas",
    "neth-web-ui-3d",
  ],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "require-corp" },
          // Workspace navigation is client-side. The atlas requests a coarse country only on user action.
          // Geolocation and the chat microphone are same-origin; fullscreen also serves the deck's video player.
          { key: "Permissions-Policy", value: 'camera=(), geolocation=(self), accelerometer=(), gyroscope=(), magnetometer=(), payment=(), usb=(), browsing-topics=(), microphone=(self), fullscreen=(self "https://player.vimeo.com")' },
        ],
      },
      {
        source: "/deck/neth-deck",
        headers: [
          // Vimeo's external player does not opt in to the app's embedder isolation.
          { key: "Cross-Origin-Embedder-Policy", value: "unsafe-none" },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, max-age=0, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
          { key: "Content-Security-Policy", value: "default-src 'none'; connect-src 'self'; script-src 'self'" },
        ],
      },
      {
        source: "/offline.html",
        headers: [
          { key: "Cache-Control", value: "no-cache" },
          { key: "Content-Security-Policy", value: "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; manifest-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'" },
        ],
      },
    ];
  },
};

export default nextConfig;
