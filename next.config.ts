import type { NextConfig } from "next";
import { networkInterfaces } from "node:os";

let localAddresses: string[] = [];
if (process.env.NODE_ENV === "development") {
  try {
    localAddresses = Object.values(networkInterfaces())
      .flatMap((interfaces) => interfaces ?? [])
      .filter((address) => address.family === "IPv4" && !address.internal)
      .map((address) => address.address);
  } catch {
    // Builds and restricted hosts may not expose network interfaces.
  }
}

const nextConfig: NextConfig = {
  // Next dev must serve its JS assets to phones opening the notebook's LAN IP.
  allowedDevOrigins: [...new Set(localAddresses)],
};

export default nextConfig;
