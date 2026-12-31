import os from "node:os";
import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

const isDev = process.env.NODE_ENV === "development";

if (isDev) {
  initOpenNextCloudflareForDev();
}

function getLocalLanHosts(): string[] {
  const hosts = new Set<string>(["localhost", "127.0.0.1"]);
  const nets = os.networkInterfaces();
  for (const list of Object.values(nets)) {
    for (const item of list ?? []) {
      if (item.family === "IPv4" && !item.internal) {
        hosts.add(item.address);
      }
    }
  }
  return [...hosts];
}

const nextConfig: NextConfig = {
  ...(isDev
    ? {
        allowedDevOrigins: [
          ...getLocalLanHosts(),
          "192.168.*.*",
          "10.*.*.*",
          "*.trycloudflare.com",
          "*.ngrok-free.app",
          "*.ngrok.io",
        ],
        experimental: {
          serverActions: {
            allowedOrigins: [
              "localhost:3000",
              "127.0.0.1:3000",
              ...getLocalLanHosts().map((host) => `${host}:3000`),
              "*.trycloudflare.com",
              "*.ngrok-free.app",
              "*.ngrok.io",
            ],
          },
        },
      }
    : {}),
  images: {
    unoptimized: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
