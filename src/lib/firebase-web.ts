import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getMessaging, getToken, isSupported, onMessage, type MessagePayload } from "firebase/messaging";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyBf8hxS3aI1XZu2D7TtWGqUiLUc74vQkKo",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "permis-b60c9.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "permis-b60c9",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "permis-b60c9.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "540341275303",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:540341275303:web:0f6d36378e59325c8be982",
};

function getFirebaseApp(): FirebaseApp {
  return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

export function isIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

export function isStandalonePwa(): boolean {
  if (typeof window === "undefined") return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    window.matchMedia?.("(display-mode: standalone)")?.matches === true
  );
}

export function hasNativePushApis(): boolean {
  if (typeof window === "undefined") return false;
  return (
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window
  );
}

export async function isPushSupported(): Promise<boolean> {
  if (!hasNativePushApis()) return false;
  try {
    const firebaseOk = await isSupported();
    if (firebaseOk) return true;
  } catch {
    // Fallback for iOS 16.4+ standalone PWA where WebKit supports PushManager natively
  }
  return isIosDevice() && isStandalonePwa() && hasNativePushApis();
}

export function detectDeviceLabel(): string {
  if (typeof navigator === "undefined") return "Navigateur Web";
  const ua = navigator.userAgent;
  const os = /iPhone|iPad|iPod/i.test(ua)
    ? "iOS"
    : /Android/i.test(ua)
      ? "Android"
      : /Windows/i.test(ua)
        ? "Windows"
        : /Mac/i.test(ua)
          ? "macOS"
          : "Linux";
  const browser = /Edg/i.test(ua)
    ? "Edge"
    : /Chrome/i.test(ua)
      ? "Chrome"
      : /Firefox/i.test(ua)
        ? "Firefox"
        : /Safari/i.test(ua)
          ? "Safari"
          : "Navigateur";
  return `${browser} sur ${os}`;
}

export async function requestFcmToken(): Promise<{ token: string | null; reason?: string }> {
  if (!hasNativePushApis()) {
    if (isIosDevice() && !isStandalonePwa()) {
      return {
        token: null,
        reason:
          "Sur iPhone, ajoutez d'abord PermiConduit à l'écran d'accueil (Partager → Sur l'écran d'accueil), puis ouvrez l'app installée pour activer les notifications.",
      };
    }
    return { token: null, reason: "Votre navigateur ne prend pas en charge les notifications Push." };
  }

  const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;
  if (!vapidKey) {
    return {
      token: null,
      reason: "Clé VAPID manquante (VITE_FIREBASE_VAPID_KEY). Configurez-la dans vos variables d'environnement.",
    };
  }

  // IMPORTANT (iOS Safari PWA) : Notification.requestPermission() doit être appelé
  // avant tout `await` pour conserver le geste utilisateur.
  const permission =
    Notification.permission === "granted"
      ? "granted"
      : await Notification.requestPermission();
  if (permission !== "granted") {
    return {
      token: null,
      reason:
        permission === "denied"
          ? "Les notifications ont été bloquées. Autorisez-les dans les réglages du site ou de votre téléphone."
          : "Autorisation non accordée.",
    };
  }

  const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
  await navigator.serviceWorker.ready;

  const messaging = getMessaging(getFirebaseApp());
  const token = await getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: registration,
  });

  if (!token) {
    return { token: null, reason: "Impossible d'obtenir un jeton de notification." };
  }
  return { token };
}

export async function listenForegroundMessages(
  callback: (payload: MessagePayload) => void,
): Promise<() => void> {
  const supported = await isPushSupported();
  if (!supported) return () => {};
  const messaging = getMessaging(getFirebaseApp());
  return onMessage(messaging, callback);
}
