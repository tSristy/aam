export default function manifest() {
  return {
    name: 'Amzad Ali Memorial Foundation',
    short_name: 'AAMF',
    description: 'Free health camps, free eye operations and relief in Mymensingh, Bangladesh.',
    start_url: '/',
    scope: '/',
    lang: 'en',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#1B368B',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
    ],
  };
}
