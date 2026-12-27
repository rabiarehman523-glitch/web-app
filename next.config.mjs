/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

const nextConfig = {
  reactStrictMode: true,
  // Hide the floating Next.js dev badge (it overlapped the mobile bottom nav in development).
  devIndicators: false,
  // Don't let `next dev` write an AGENTS.md into the project folder.
  agentRules: false,
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,
  experimental: { optimizePackageImports: ['lucide-react'] },
  // PGlite (embedded Postgres used when DATABASE_URL is not set) and pg must not be bundled.
  serverExternalPackages: ['@electric-sql/pglite', 'pg'],
  async headers() {
<<<<<<< HEAD
    return [
      { source: '/:path*', headers: securityHeaders },
      // product photos and logos are static files: let browsers and the CDN keep them
      { source: '/products/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
      { source: '/:file(logo.svg|logo-mark.svg)', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
    ];
=======
    return [{ source: '/:path*', headers: securityHeaders }];
>>>>>>> accc24dde0b0520475d4f20ac1806e4d3ee735b7
  },
};

export default nextConfig;
