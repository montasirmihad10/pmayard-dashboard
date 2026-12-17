import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage, deleteToken } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);

export const getFCMToken = async () => {
  try {
    if (!("Notification" in window) || !("serviceWorker" in navigator)) {
      return null;
    }

    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      return null;
    }

    const registration = await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js"
    );
    await registration.update();

    const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
    if (!vapidKey) {
      return null;
    }

    // Reset cached token and old subscription if VAPID or project changed
    const storedProjectId = localStorage.getItem("fcm_project_id");
    const storedVapidKey = localStorage.getItem("fcm_vapid_key");

    if (
      (storedProjectId && storedProjectId !== firebaseConfig.projectId) ||
      (storedVapidKey && storedVapidKey !== vapidKey)
    ) {
      try {
        await deleteToken(messaging);
      } catch {}
      try {
        const sub = await registration.pushManager.getSubscription();
        if (sub) await sub.unsubscribe();
      } catch {}
    }
    localStorage.setItem("fcm_project_id", firebaseConfig.projectId);
    localStorage.setItem("fcm_vapid_key", vapidKey);

    const currentToken = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    });

    return currentToken || null;
  } catch (err) {
    console.error("FCM Error retrieving token:", err);
    return null;
  }
};

export const onMessageListener = (callback) => {
  return onMessage(messaging, (payload) => {
    if (callback) {
      callback(payload);
    }

    // Display native browser notification if in foreground and allowed
    if (Notification.permission === "granted" && payload?.notification) {
      const title = payload.notification.title || "LMS Notification";
      const options = {
        body: payload.notification.body || "",
        data: payload.data,
      };

      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.ready
          .then((reg) => {
            reg.showNotification(title, options);
          })
          .catch(() => {
            try {
              new Notification(title, options);
            } catch {}
          });
      } else {
        try {
          new Notification(title, options);
        } catch {}
      }
    }
  });
};

if (typeof window !== "undefined") {
  try {
    onMessageListener();
  } catch {}
}

export const resetFCMSubscription = async () => {
  try {
    localStorage.removeItem("fcm_project_id");
    localStorage.removeItem("fcm_vapid_key");
    await deleteToken(messaging);
    if ("serviceWorker" in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      for (const reg of registrations) {
        const sub = await reg.pushManager.getSubscription();
        if (sub) await sub.unsubscribe();
      }
    }
    return true;
  } catch (e) {
    console.error("Error resetting subscription:", e);
    return false;
  }
};

if (typeof window !== "undefined") {
  window.resetFCM = resetFCMSubscription;
}
