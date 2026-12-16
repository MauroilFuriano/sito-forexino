/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [{ source: "/notizie", destination: "/calendario", permanent: true }];
  },
};

export default nextConfig;
