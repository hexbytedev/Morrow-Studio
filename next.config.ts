import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  // The backend's invitation e-mail links to the prototype's /invite.html by default.
  async redirects() {
    return [{ source: "/invite.html", destination: "/invite", permanent: false }];
  },
   allowedDevOrigins: ['sandbox-local.hexbyte.dev'],
};

export default nextConfig;
