
const CACHE_NAME = "ict-ravindra-v3";

const APP_FILES = [
  "./",
  "./index.html",
  "./manifest.json"
];

// Firebase SDK
importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js"
);

importScripts(
  "https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js"
);

// Firebase Configuration
firebase.initializeApp({
  apiKey: "AIzaSyBmnMjmL20f5uyK69j6d-bp-Ca7i1XzkNo",
  authDomain: "ict-with-ravindra-gamage.firebaseapp.com",
  projectId: "ict-with-ravindra-gamage",
  storageBucket: "ict-with-ravindra-gamage.firebasestorage.app",
  messagingSenderId: "293064771483",
  appId: "1:293064771483:web:af801d650420011b62c33e",
  measurementId: "G-80CRFSZ2D1"
});

const messaging = firebase.messaging();

// Background Notifications
messaging.onBackgroundMessage(payload => {

  const title =
    payload.data?.title ||
    payload.notification?.title ||
    "ICT WITH RAVINDRA GAMAGE";

  const options = {
    body:
      payload.data?.body ||
      payload.notification?.body ||
      "ඔබට නව දැනුම්දීමක් ඇත.",

    icon: "./icon.png",
    badge: "./icon.png",

    data: {
      url: payload.data?.url || "./"
    }
  };

  return self.registration.showNotification(title, options);
});

// Notification Click
self.addEventListener("notificationclick", event => {

  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "./",
    self.location.origin
  ).href;

  event.waitUntil(
    self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(async clients => {

      for (const client of clients) {
        if (client.url.startsWith(self.location.origin)) {
          await client.navigate(targetUrl);
          return client.focus();
        }
      }

      return self.clients.openWindow(targetUrl);
    })
  );
});

// Install
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(APP_FILES)
    )
  );
});

// Update
self.addEventListener("message", event => {
  if (
    event.data &&
    event.data.type === "SKIP_WAITING"
  ) {
    self.skipWaiting();
  }
});

// Activate
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Fetch
self.addEventListener("fetch", event => {

  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate") {

    event.respondWith(
      fetch(event.request).catch(async () => {
        return await caches.match("./index.html");
      })
    );

    return;
  }

  event.respondWith(
    caches.match(event.request).then(cached => {

      return cached || fetch(event.request).then(response => {

        if (response.ok) {
          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache =>
            cache.put(event.request, copy)
          );
        }

        return response;
      });
    })
  );
});
