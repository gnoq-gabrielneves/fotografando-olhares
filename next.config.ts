import type { NextConfig } from "next";

// Headers de segurança aplicados a todas as rotas. O app trata dados de saúde
// (LGPD art. 11), então bloqueamos iframe, sniffing de MIME, envio de URL
// completa para outros sites e acesso a câmera/microfone/localização.
const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
];

const nextConfig: NextConfig = {
  experimental: {
    preloadEntriesOnStart: false,
    serverActions: {
      bodySizeLimit: "5mb",
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
