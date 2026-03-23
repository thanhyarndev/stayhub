import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  allowedDevOrigins: ["192.168.1.239", "192.168.1.239:3000", "http://192.168.1.239", "http://192.168.1.239:3000"],
};

export default nextConfig;
