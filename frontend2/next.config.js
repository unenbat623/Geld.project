/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Every page is static, so Cloudflare serves the "out" folder without running any code.
  output: "export",
};

module.exports = nextConfig;
