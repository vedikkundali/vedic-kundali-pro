/** @type {import('next').NextConfig} */

const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['@swisseph/node'],
  },
};

export default nextConfig;
