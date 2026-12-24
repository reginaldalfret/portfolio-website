/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  outputFileTracing: false,
  async redirects() {
    return [
      {
        source: "/sitemap",
        destination: "/sitemap.xml",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/stacks/:stack",
        destination: "/stacks/:stack/index.html",
      },
      {
        source: "/stacks/:stack/",
        destination: "/stacks/:stack/index.html",
      },
      {
        source: "/portfolio-leptos-:file",
        destination: "/stacks/leptos/portfolio-leptos-:file",
      },
      {
        source: "/static/portfolio/:file*",
        destination: "/:file*",
      },
    ];
  },
  // Vercel's headers from vercel.json are moved here because Cloudflare
  // does not read vercel.json. Keep WebAssembly MIME types explicit.
  async headers() {
    return [
      {
        source: "/stacks/leptos/:path*.wasm",
        headers: [
          { key: "Content-Type", value: "application/wasm" },
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/stacks/blazor/:path*.wasm",
        headers: [{ key: "Content-Type", value: "application/wasm" }],
      },
      {
        source: "/((?!_next/static|stacks/leptos).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
          {
            key: "Cloudflare-CDN-Cache-Control",
            value: "public, max-age=300, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
