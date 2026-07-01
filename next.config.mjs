/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // Matter.js engines should mount once; strict-mode double-invoke is handled, but this keeps physics clean in dev.
};

export default nextConfig;
