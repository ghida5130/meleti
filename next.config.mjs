/** @type {import('next').NextConfig} */

import withPWA from "next-pwa";

const pwaConfig = {
    dest: "public",
    register: true,
    skipWaiting: true,
    disable: process.env.NODE_ENV !== "production",
    buildExcludes: [/middleware-manifest\.json$/],
};

const nextConfig = {
    swcMinify: true,
    images: {
        // 표지는 YES24가 크기별로 제공하므로 Vercel 이미지 변환을 거치지 않고 원본 주소로 직접 표시
        // (크롤러가 표지를 대량으로 요청해도 Vercel 이미지 변환 한도를 쓰지 않음)
        unoptimized: true,
        remotePatterns: [
            {
                protocol: "https",
                hostname: "image.yes24.com",
            },
            {
                protocol: "https",
                hostname: "avatars.githubusercontent.com",
            },
            {
                protocol: "https",
                hostname: "lh3.googleusercontent.com",
            },
            {
                protocol: "https",
                hostname: "firebasestorage.googleapis.com",
            },
        ],
    },
};

export default withPWA(pwaConfig)(nextConfig);
