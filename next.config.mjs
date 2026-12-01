/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // We don't use next/image. This turns the /_next/image endpoint off, which
  // several Next.js 14 security advisories target.
  images: { unoptimized: true },
};

export default nextConfig;
