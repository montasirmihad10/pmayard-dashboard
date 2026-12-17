importScripts("https://www.gstatic.com/firebasejs/10.13.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.1/firebase-messaging-compat.js");

const firebaseConfig = {
  apiKey: "AIzaSyCJvUbUe5SnvqbuB3pC--iKZ1niCjQ0Kyg",
  authDomain: "lms-app-baa54.firebaseapp.com",
  projectId: "lms-app-baa54",
  storageBucket: "lms-app-baa54.firebasestorage.app",
  messagingSenderId: "425472444456",
  appId: "1:425472444456:web:8a28f18021d206cbb30d1d",
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

messaging.onBackgroundMessage((payload) => {
  const notificationTitle = payload.notification?.title || "LMS Notification";
  const notificationOptions = {
    body: payload.notification?.body || "",
    data: payload.data,
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
