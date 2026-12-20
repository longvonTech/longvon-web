import type { NextConfig } from 'next';
import path from 'path';

const monorepoRoot = path.join(__dirname, '../..');

const nextConfig: NextConfig = {
  // standalone模式：将所有依赖打包进独立产物，生产容器不再需要node_modules
  // 配合apps/web/Dockerfile的多阶段构建，可将镜像体积从500MB+压缩到~100MB
  output: 'standalone',
  // monorepo 根目录：Docker standalone 打包 + 本地 dev 路由解析
  outputFileTracingRoot: monorepoRoot,
  turbopack: {
    root: monorepoRoot,
  },
  reactStrictMode: true,
  // The locale layout reads request headers. Emit metadata in the initial
  // <head> for every user agent, before Next.js streams the page body.
  htmlLimitedBots: /.*/,
  // 允许从阿里云OSS或CDN加载图片（生产环境图片托管域名）
  images: {
    remotePatterns: [
      // 生产环境图片CDN域名——部署时在.env.production中设置NEXT_PUBLIC_CDN_URL后取消注释
      // { protocol: 'https', hostname: '*.aliyuncs.com' },
    ],
  },
  async redirects() {
    return [
      {
        source: '/smart-ring-respiratory',
        destination: '/smart-ring-sleep-respiratory',
        permanent: true,
      },
      {
        source: '/en/smart-ring-respiratory',
        destination: '/en/smart-ring-sleep-respiratory',
        permanent: true,
      },
      // Production 301 is issued by Nginx. This is an app-layer fallback
      // (Next.js permanent redirects are 308) so /contact never 404s.
      {
        source: '/contact',
        destination: '/partner/oem',
        permanent: true,
      },
      {
        source: '/contact/',
        destination: '/partner/oem',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
