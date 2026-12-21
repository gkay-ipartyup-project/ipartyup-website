/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  serverExternalPackages: ['sharp'],
  outputFileTracingIncludes: {
    '/api/creator-badge': ['./public/screen/gkay-avatar.webp'],
  },
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      {source:"/contact",destination:"/support",permanent:true},
      ...["refund","return","delivery","cancellation","privacy"].map(name=>({source:"/"+name+"-policy",destination:"/"+name,permanent:true})),
      {
        source: '/features',
        destination: '/#features',
        permanent: true,
      },
      {
        source: '/faq',
        destination: '/#faq',
        permanent: true,
      },
      {
        source: '/downloads',
        destination: '/download',
        permanent: true,
      },
      {
        source: '/changelog',
        destination: '/updates',
        permanent: true,
      },
      {
        source: '/release-notes',
        destination: '/updates',
        permanent: true,
      },
      {
        source: '/index.html',
        destination: '/',
        permanent: true,
      },
    ]
  },
  async headers() {
    const noindexHeader = [
      {
        key: 'X-Robots-Tag',
        value: 'noindex, nofollow',
      },
    ]

    const authHeaders = [
      {
        key: 'X-Robots-Tag',
        value: 'noindex, nofollow',
      },
      {
        key: 'Referrer-Policy',
        value: 'no-referrer',
      },
      {
        key: 'Cache-Control',
        value: 'no-store, no-cache, must-revalidate, private',
      },
    ]

    const protectedAssetHeaders = [
      {
        key: 'Cross-Origin-Resource-Policy',
        value: 'same-origin',
      },
      {
        key: 'X-Robots-Tag',
        value: 'noimageindex, nofollow',
      },
      {
        key: 'Content-Disposition',
        value: 'inline',
      },
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
    ]

    return [
      { source: '/studio/:path*', headers: protectedAssetHeaders },
      { source: '/screen/:path*', headers: protectedAssetHeaders },
      { source: '/cinema/:path*', headers: protectedAssetHeaders },
      { source: '/models/:path*', headers: protectedAssetHeaders },
      { source: '/app-video.mp4', headers: protectedAssetHeaders },
      { source: '/laptop-and-mobile.webp', headers: protectedAssetHeaders },
      { source: '/hero-cards.webp', headers: protectedAssetHeaders },
      { source: '/app-dashboard.webp', headers: protectedAssetHeaders },
      { source: '/smartphone-bezel.webp', headers: protectedAssetHeaders },
      {
        source: '/order/:path*', headers: authHeaders,
      },
      { source:'/checkout', headers:authHeaders },
      {
        source: '/auth/:path*',
        headers: authHeaders,
      },
      {
        source: '/patreon/:path*',
        headers: noindexHeader,
      },
      {
        source: '/watch-ad.html',
        headers: noindexHeader,
      },
      {
        source: '/watch-ad-mobile.html',
        headers: noindexHeader,
      },
      {
        source: '/ad-160x600.html',
        headers: noindexHeader,
      },
      {
        source: '/ad-728x90.html',
        headers: noindexHeader,
      },
    ]
  },
}

export default nextConfig
