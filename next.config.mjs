/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // The files in public/ have no version in their name: a visitor keeps them for a day, and after that
  // still sees them at once while the browser looks for newer ones.
  headers: async () => [{ source: "/theme/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=2592000" }] }],
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 85] },
};

export default nextConfig;
