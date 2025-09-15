/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      {
        source: '/',
        destination: '/buyers',
        permanent: true,
      },
    ];
  },
};

module.exports = nextConfig;