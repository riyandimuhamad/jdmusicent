/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  async redirects() {
    return [
      {
        source: "/invite-wedding-:clientSlug",
        destination: "/invite-wedding/:clientSlug",
        permanent: true,
      },
      {
        source: "/invitation/:clientSlug",
        destination: "/invite-wedding/:clientSlug",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
