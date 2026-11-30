/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: [
      'teal-artistic-bonobo-612.mypinata.cloud',
      'gateway.pinata.cloud',
      'peedqjqlcmvhslsbvnpa.supabase.co'
    ],
  },
  experimental: {
    serverActions: true
  },
  serverExternalPackages: [],
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Explicitly disable static exports
  output: 'standalone'
}

module.exports = nextConfig
