/** @type {import('next').NextConfig} */
const nextConfig = {
  // ─── Security Headers ───
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // XSS koruması
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          // Clickjacking koruması - iframe içinde gösterilmesini engelle
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          // Referrer bilgisi sızmasını engelle
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          // HTTPS zorlama
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          // İzin politikası - gereksiz API'leri kapat
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
          },
          // Content Security Policy
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data:",
              "connect-src 'self'",
              "frame-ancestors 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join('; '),
          },
        ],
      },
    ];
  },

  // Body size limiti
  experimental: {
    serverActions: {
      bodySizeLimit: '4kb',
    },
  },
}

module.exports = nextConfig
