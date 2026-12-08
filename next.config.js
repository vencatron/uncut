/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config, { isServer }) => {
    if (!isServer) {
      // jsdom and dompurify (server-side usage) must not be bundled for the browser
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        child_process: false,
        crypto: false,
        stream: false,
        path: false,
        os: false,
        http: false,
        https: false,
        zlib: false,
        url: false,
        util: false,
        assert: false,
        events: false,
        buffer: false,
        querystring: false,
      };
    }
    return config;
  },
  async redirects() {
    return [
      {
        source: "/",
        has: [{ type: "host", value: "uncutpackaging.com" }],
        destination: "https://www.uncutpackaging.com/",
        permanent: true,
      },
      {
        source: "/:path+",
        has: [{ type: "host", value: "uncutpackaging.com" }],
        destination: "https://www.uncutpackaging.com/:path+",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/sitemap.xml",
        destination: "/api/sitemap",
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.shopify.com",
      },
      {
        protocol: "https",
        hostname: "uncutpackaging.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // TODO: Replace unsafe-inline with nonce-based CSP for script-src once Next.js nonce support is configured
          {
            key: "Content-Security-Policy",
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://cdn.shopify.com https://uncutpackaging.com; media-src 'self'; connect-src 'self' https://uncut-packaging.myshopify.com; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=31536000; includeSubDomains",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
