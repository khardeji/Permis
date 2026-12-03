/* eslint-disable no-undef */
// Service Worker unifié PermiConduit (PWA + Web Push Android / iOS 16.4+ / Desktop)
// Aucun importScripts externe pour garantir un réveil fiable sur iOS Safari et mobile.

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Pass-through pour assurer l'installabilité PWA sans interférer avec le SSR / Supabase
});

self.addEventListener("push", (event) => {
  let payload = {};
  if (event.data) {
    try {
      payload = event.data.json();
    } catch {
      try {
        payload = { data: { title: "PermiConduit", body: event.data.text() } };
      } catch {
        payload = {};
      }
    }
  }

  const data = payload.data || {};
  const notif = payload.notification || {};
  const title = data.title || notif.title || "PermiConduit";
  const body = data.body || notif.body || "";
  const link = data.link || payload.fcmOptions?.link || "/";
  const category = data.category || "general";
  const tag = `permiconduit-${category}-${Date.now()}`;

  event.waitUntil(
    (async () => {
      try {
        const windowClients = await self.clients.matchAll({
          type: "window",
          includeUncontrolled: true,
        });
        for (const client of windowClients) {
          client.postMessage({
            type: "PERMICONDUIT_PUSH",
            title,
            body,
            link,
            category,
          });
        }
      } catch {
        // ignore client broadcast errors
      }

      // Toujours afficher la notification système dans event.waitUntil :
      // indispensable pour iOS 16.4+ Safari PWA (sinon Apple révoque l'abonnement)
      // et pour afficher la bannière en haut + son sur Android.
      await self.registration.showNotification(title, {
        body,
        icon: "/pwa-192.png",
        badge: "/logo-mark.png",
        vibrate: [250, 100, 250],
        silent: false,
        renotify: true,
        tag,
        data: { link },
      });
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl =
    event.notification?.data?.link ||
    event.notification?.data?.FCM_MSG?.data?.link ||
    "/";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if ("focus" in client) {
          if ("navigate" in client) {
            client.navigate(targetUrl).catch(() => {});
          }
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    }),
  );
});
