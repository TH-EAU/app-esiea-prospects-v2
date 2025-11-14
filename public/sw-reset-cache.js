self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    for (const key of keys) {
      if (key.includes('workbox-precache') || key.includes('workbox-cache')) {
        console.log('[SW] Purging old cache:', key);
        await caches.delete(key);
      }
    }
  })());
});
