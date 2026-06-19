/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Enables a small, self-contained production server image (used by Docker).
  output: 'standalone',
};

export default nextConfig;
