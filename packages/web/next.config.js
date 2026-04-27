/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    CONFLUENCE_API_TOKEN: process.env.CONFLUENCE_API_TOKEN,
    CONFLUENCE_EMAIL: process.env.CONFLUENCE_EMAIL,
    CONFLUENCE_SPACE_KEY: process.env.CONFLUENCE_SPACE_KEY,
    CONFLUENCE_BASE_URL: process.env.CONFLUENCE_BASE_URL,
    OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL,
  },
  transpilePackages: ['@confluence-ai/core'],
  // Removed custom webpack alias for '@confluence-ai/core'
  // Next.js will use pnpm workspace and transpilePackages for resolution
}

module.exports = nextConfig
