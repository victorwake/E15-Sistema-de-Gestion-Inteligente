import type { NextConfig } from "next"

const TECBA_API = process.env.TECBA_API_URL ?? "http://127.0.0.1:8000"

const nextConfig: NextConfig = {
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${TECBA_API}/api/v1/:path*`,
      },
    ]
  },
}

export default nextConfig
