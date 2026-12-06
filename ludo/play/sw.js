// Ludo service worker: only for notifications ("Ann wants to play", "Ann started a game — join").
// No caching: the page always comes from the network.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let m = {};
  try { m = e.data ? e.data.json() : {}; } catch { m = { title: 'Ludo', body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(m.title || 'Ludo', {
    body: m.body || '', tag: m.tag || 'ludo', renotify: true,
    icon: 'icon-192.png', badge: 'icon-192.png',
    data: { url: m.url || './' },
    actions: m.kind === 'invite' ? [{ action: 'join', title: 'Join the game' }] : [{ action: 'open', title: 'Open Ludo' }],
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (w.url.startsWith(self.registration.scope)) { await w.focus(); w.postMessage({ open: url }); return; }
    }
    await self.clients.openWindow(url);
  })());
});
