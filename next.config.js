/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'teal-artistic-bonobo-612.mypinata.cloud',
      'gateway.pinata.cloud'
    ],
  },
  experimental: {
    serverActions: true,
  },
}

module.exports = nextConfig 