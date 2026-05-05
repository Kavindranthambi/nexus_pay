import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { StaleWhileRevalidate, NetworkFirst } from 'workbox-strategies';
import { BackgroundSyncPlugin } from 'workbox-background-sync';
import { ExpirationPlugin } from 'workbox-expiration';

// This is required for Vite PWA plugin to inject the manifest
declare let self: ServiceWorkerGlobalScope;

cleanupOutdatedCaches();

// 1. Caching Strategy: Precache static assets
precacheAndRoute(self.__WB_MANIFEST || []);

// 2. Background Sync Logic
// If the app goes offline, failed POST requests (like sending money or syncing)
// will be queued in IndexedDB by Workbox and automatically retried when internet restores.
const bgSyncPlugin = new BackgroundSyncPlugin('offline-transactions-queue', {
  maxRetentionTime: 24 * 60, // Retry for up to 24 Hours (specified in minutes)
});

// Explicitly handle offline transaction syncs via background sync
registerRoute(
  ({ url }) => url.pathname.includes('/api/payments/send') || url.pathname.includes('/api/offline/sync'),
  new NetworkFirst({
    cacheName: 'offline-mutations',
    plugins: [bgSyncPlugin]
  }),
  'POST'
);

// 3. Caching Strategy: Dynamic API Requests
// Use NetworkFirst for user data (balances, contacts) to ensure freshness,
// but fallback to cached data if offline.
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/'),
  new NetworkFirst({
    cacheName: 'api-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 24 * 60 * 60, // 1 Day
      }),
    ],
  }),
  'GET'
);

// 4. Caching Strategy: Fonts and Images
// Use StaleWhileRevalidate for fast loading of non-critical assets
registerRoute(
  ({ request }) => request.destination === 'image' || request.destination === 'font',
  new StaleWhileRevalidate({
    cacheName: 'assets-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 7 * 24 * 60 * 60, // 7 Days
      }),
    ],
  })
);

// Install new service worker immediately
self.addEventListener('install', () => {
  self.skipWaiting();
});

// Take over the page immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});
