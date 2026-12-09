/** @type {import('next').NextConfig} */
//
// Two build flavors:
// - Default (`npm run build` / `npm run dev`): a Node server build with the
//   /api/brief route, which calls the Tokenized Stocks API server-side.
// - Static export (`npm run build:pages`, sets STATIC_EXPORT=1): a fully
//   static site for GitHub Pages under /stockpilot. The API route is moved
//   aside by scripts/build-pages.mjs for that build; briefs are then
//   generated in the browser (see src/lib/brief-client.ts).
const isStaticExport = process.env.STATIC_EXPORT === "1";

const nextConfig = {
  reactStrictMode: true,
  ...(isStaticExport
    ? {
        output: "export",
        basePath: "/stockpilot",
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
