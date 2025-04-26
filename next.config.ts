import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        port: '',
        pathname: '/**',
      },
    ],
  },
  experimental: {
    // Add your preview URL origin here for Turbopack dev server
    allowedDevOrigins: ["https://9004-idx-studio-1745701080315.cluster-aj77uug3sjd4iut4ev6a4jbtf2.cloudworkstations.dev"]
  }
};

export default nextConfig;
