import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MCA - C. S. I Institute of Technology, Thovalai',
    short_name: 'MCA Hub',
    description: 'Comprehensive learning portal for MCA students at C. S. I Institute of Technology, Thovalai.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#0769ce',
    icons: [
      {
        src: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
