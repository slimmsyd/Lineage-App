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
  env: {
    MONGODB_URI: process.env.MONGODB_URI,
  },
  serverRuntimeConfig: {
    MONGODB_URI: process.env.MONGODB_URI,
  },
  publicRuntimeConfig: {
    MONGODB_URI: process.env.MONGODB_URI,
  }
}

module.exports = nextConfig