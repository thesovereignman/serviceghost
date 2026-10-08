import type { NextConfig } from 'next'
import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'

const projectRoot = dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  turbopack: {
    root: projectRoot,
  },
  async redirects() {
    return [
      // Old SKU URLs redirect to pricing or homepage
      {
        source: '/job-capture',
        destination: '/pricing',
        permanent: false,
      },
      {
        source: '/website-launch',
        destination: '/pricing',
        permanent: false,
      },
      {
        source: '/ghost-agent',
        destination: '/pricing',
        permanent: false,
      },
      // Old scorecard naming
      {
        source: '/scorecard',
        destination: '/#scan',
        permanent: false,
      },
    ]
  },
}

export default nextConfig
