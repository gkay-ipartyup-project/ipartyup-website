/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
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

    return [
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
