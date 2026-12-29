/** @type {import('next').NextConfig} */

const contentSecurityPolicyReportOnly = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.facebook.com https://connect.facebook.net",
  "frame-ancestors 'self' https://v0.app https://*.v0.app https://*.vercel.app",
  "base-uri 'self'",
  "form-action 'self' https://pay.cakto.com.br",
].join('; ')

const nextConfig = {
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          // Report-only nesta primeira etapa: registra violações sem bloquear a experiência.
          { key: 'Content-Security-Policy-Report-Only', value: contentSecurityPolicyReportOnly },
        ],
      },
    ]
  },
}

export default nextConfig
