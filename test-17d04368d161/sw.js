// Speichert bewusst nichts: Der Testlink läuft nur online.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
