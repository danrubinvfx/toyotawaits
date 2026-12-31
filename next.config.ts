import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentUpgrade: 'security',
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'media.toyota.ca',
      },
      {
        protocol: 'https',
        hostname: 'pressroom.toyota.com',
      },
      {
        protocol: 'https',
        hostname: 'media.assets.convertus.rocks',
      },
      {
        protocol: 'https',
        hostname: '**.convertus.rocks',
      },
      {
        protocol: 'https',
        hostname: '**.convertus.com',
      },
      {
        protocol: 'https',
        hostname: '**.toyota.ca',
      },
      {
        protocol: 'https',
        hostname: '**.toyota.com',
      },
      {
        protocol: 'https',
        hostname: '**.dealerprocess.ca',
      },
      {
        protocol: 'https',
        hostname: '**.dealerprocess.com',
      },
      {
        protocol: 'https',
        hostname: 'prod.pictures.autoscout24.net',
      },
      {
        protocol: 'https',
        hostname: '**.sm360.ca',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: '/wait-times/prius-prime',
        has: [
          {
            type: 'host',
            value: 'toyotawaits.ca',
          },
        ],
        destination: 'https://www.toyotawaits.ca/wait-times/prius',
        permanent: true,
      },
      {
        source: '/prius-prime',
        has: [
          {
            type: 'host',
            value: 'toyotawaits.ca',
          },
        ],
        destination: 'https://www.toyotawaits.ca/wait-times/prius',
        permanent: true,
      },
      {
        source: '/prius-prime/:powertrain',
        has: [
          {
            type: 'host',
            value: 'toyotawaits.ca',
          },
        ],
        destination: 'https://www.toyotawaits.ca/wait-times/prius',
        permanent: true,
      },
      {
        source: '/prius-prime/:powertrain/:province',
        has: [
          {
            type: 'host',
            value: 'toyotawaits.ca',
          },
        ],
        destination: 'https://www.toyotawaits.ca/wait-times/prius',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'toyotawaits.ca',
          },
        ],
        destination: 'https://www.toyotawaits.ca/:path*',
        permanent: true,
      },
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'toyotawaits.com',
          },
        ],
        destination: 'https://www.toyotawaits.com/:path*',
        permanent: true,
      },
      { source: '/rav4', destination: '/wait-times/rav4', permanent: true },
      { source: '/rav4-prime', destination: '/wait-times/rav4', permanent: true },
      { source: '/sienna', destination: '/wait-times/sienna', permanent: true },
      { source: '/corolla-cross', destination: '/wait-times/corolla-cross', permanent: true },
      { source: '/grand-highlander', destination: '/wait-times/grand-highlander', permanent: true },
      { source: '/land-cruiser', destination: '/wait-times/land-cruiser', permanent: true },
      { source: '/camry', destination: '/wait-times/camry', permanent: true },
      { source: '/prius', destination: '/wait-times/prius', permanent: true },
      { source: '/prius-prime', destination: '/wait-times/prius', permanent: true },
      { source: '/prius-prime/:path*', destination: '/wait-times/prius', permanent: true },
      { source: '/wait-times/prius-prime', destination: '/wait-times/prius', permanent: true },
      { source: '/wait-times/prius-prime/:path*', destination: '/wait-times/prius', permanent: true },
      { source: '/faq', destination: '/', permanent: true },
      { source: '/tacoma', destination: '/wait-times/tacoma', permanent: true },
      { source: '/tundra', destination: '/wait-times/tundra', permanent: true },
      { source: '/sequoia', destination: '/wait-times/sequoia', permanent: true },
      { source: '/4runner', destination: '/wait-times/4runner', permanent: true },
      { source: '/highlander', destination: '/wait-times/highlander', permanent: true },
      { source: '/corolla', destination: '/wait-times/corolla', permanent: true },
      { source: '/crown-signia', destination: '/wait-times/crown-signia', permanent: true },
      { source: '/wait-times/gx550', destination: '/wait-times/lexus-gx550', permanent: true },
      { source: '/wait-times/tx', destination: '/wait-times/lexus-tx', permanent: true },
      { source: '/wait-times/nx', destination: '/wait-times/lexus-nx', permanent: true },
      { source: '/wait-times/rx', destination: '/wait-times/lexus-rx', permanent: true },
      { source: '/gx550', destination: '/wait-times/lexus-gx550', permanent: true },
      { source: '/lexus-gx550', destination: '/wait-times/lexus-gx550', permanent: true },
      { source: '/tx', destination: '/wait-times/lexus-tx', permanent: true },
      { source: '/lexus-tx', destination: '/wait-times/lexus-tx', permanent: true },
      { source: '/nx', destination: '/wait-times/lexus-nx', permanent: true },
      { source: '/lexus-nx', destination: '/wait-times/lexus-nx', permanent: true },
      { source: '/rx', destination: '/wait-times/lexus-rx', permanent: true },
      { source: '/lexus-rx', destination: '/wait-times/lexus-rx', permanent: true },
      {
        source: '/:model(rav4|sienna|corolla-cross|grand-highlander|camry|land-cruiser|tacoma|tundra|sequoia|4runner|highlander|corolla|crown-signia|prius|lexus-gx550|lexus-tx|lexus-nx|lexus-rx)',
        destination: '/wait-times/:model',
        permanent: true,
      },
      {
        source: '/:model(rav4|sienna|corolla-cross|grand-highlander|camry|land-cruiser|tacoma|tundra|sequoia|4runner|highlander|corolla|crown-signia|prius|lexus-gx550|lexus-tx|lexus-nx|lexus-rx)/:powertrain/:province(ab|bc|mb|nb|nl|ns|nt|nu|on|pe|qc|sk|yt)',
        has: [
          {
            type: 'host',
            value: '(?:www\\.)?toyotawaits\\.com',
          },
        ],
        destination: 'https://www.toyotawaits.ca/:model/:powertrain/:province',
        permanent: true,
      },
      {
        source: '/:model(rav4|sienna|corolla-cross|grand-highlander|camry|land-cruiser|tacoma|tundra|sequoia|4runner|highlander|corolla|crown-signia|prius|lexus-gx550|lexus-tx|lexus-nx|lexus-rx)/:powertrain/:province',
        destination: '/wait-times/:model',
        permanent: true,
      },
      {
        source: '/:model(rav4|sienna|corolla-cross|grand-highlander|camry|land-cruiser|tacoma|tundra|sequoia|4runner|highlander|corolla|crown-signia|prius|lexus-gx550|lexus-tx|lexus-nx|lexus-rx)/:powertrain',
        destination: '/wait-times/:model',
        permanent: true,
      },
      { source: '/mods/rav4', destination: '/guides/rav4-se-mods', permanent: false },
      { source: '/mods/sienna', destination: '/guides/sienna-mods', permanent: false },
      { source: '/mods/grand-highlander', destination: '/guides/grand-highlander-mods', permanent: false },
      { source: '/mods/land-cruiser', destination: '/guides/land-cruiser-mods', permanent: false },
      { source: '/mods/prius', destination: '/guides/prius-mods', permanent: false },
      { source: '/mods/prius-prime', destination: '/guides/prius-mods', permanent: false },
      { source: '/mods/corolla', destination: '/guides/corolla-mods', permanent: false },
      { source: '/mods/corolla-cross', destination: '/guides/corolla-mods', permanent: false },
      { source: '/mods/sequoia', destination: '/guides/sequoia-mods', permanent: false },
      { source: '/mods', destination: '/guides', permanent: false },
      { source: '/guides/winter-tires', destination: '/tires', permanent: true },
      { source: '/guides/rav4-2026-vs-2027', destination: '/guides/toyota-rav4-2026-vs-2027', permanent: true },
      { source: '/guides/sienna-2026-vs-2027', destination: '/guides/toyota-sienna-2026-vs-2027', permanent: true },
      { source: '/guides/grand-highlander-2026-vs-2027', destination: '/guides/toyota-grand-highlander-2026-vs-2027', permanent: true },
      { source: '/guides/corolla-cross-2026-vs-2027', destination: '/guides/toyota-corolla-cross-2026-vs-2027', permanent: true },
      { source: '/guides/tundra-2026-vs-2027', destination: '/guides/toyota-tundra-2026-vs-2027', permanent: true },
      { source: '/guides/sequoia-2026-vs-2027', destination: '/guides/toyota-sequoia-2026-vs-2027', permanent: true },
      { source: '/guides/highlander-2026-vs-2027', destination: '/guides/toyota-highlander-2026-vs-2027', permanent: true },
      { source: '/guides/camry-2026-vs-2027', destination: '/guides/toyota-camry-2026-vs-2027', permanent: true },
      { source: '/guides/land-cruiser-2026-vs-2027', destination: '/guides/toyota-land-cruiser-2026-vs-2027', permanent: true },
      { source: '/guides/prius-2026-vs-2027', destination: '/guides/toyota-prius-2026-vs-2027', permanent: true },
      { source: '/guides/4runner-2026-vs-2027', destination: '/guides/toyota-4runner-2026-vs-2027', permanent: true },
      { source: '/guides/tacoma-2026-vs-2027', destination: '/guides/toyota-tacoma-2026-vs-2027', permanent: true },
      { source: '/wait-times/rav4-hybrid', destination: '/wait-times/rav4', permanent: true },
      { source: '/wait-times/rav4-prime', destination: '/wait-times/rav4', permanent: true },
      { source: '/wait-times/sienna-hybrid', destination: '/wait-times/sienna', permanent: true },
      { source: '/wait-times/corolla-cross-hybrid', destination: '/wait-times/corolla-cross', permanent: true },
      { source: '/wait-times/grand-highlander-hybrid', destination: '/wait-times/grand-highlander', permanent: true },
      { source: '/wait-times/camry-hybrid', destination: '/wait-times/camry', permanent: true },
      { source: '/wait-times/highlander-hybrid', destination: '/wait-times/highlander', permanent: true },
      { source: '/wait-times/corolla-hybrid', destination: '/wait-times/corolla', permanent: true },
      { source: '/rav4-hybrid', destination: '/wait-times/rav4', permanent: true },
      { source: '/sienna-hybrid', destination: '/wait-times/sienna', permanent: true },
      { source: '/corolla-cross-hybrid', destination: '/wait-times/corolla-cross', permanent: true },
      { source: '/grand-highlander-hybrid', destination: '/wait-times/grand-highlander', permanent: true },
      { source: '/estimator', destination: '/#estimator', permanent: false },
    ];
  },
};

export default nextConfig;
