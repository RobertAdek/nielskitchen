import webpush from "web-push";
import { storage } from "./storage";

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY!;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY!;

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    "mailto:nielskitchenllc@gmail.com",
    VAPID_PUBLIC_KEY,
    VAPID_PRIVATE_KEY
  );
}

interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

async function sendToSubscription(endpoint: string, p256dh: string, auth: string, payload: PushPayload) {
  try {
    await webpush.sendNotification(
      { endpoint, keys: { p256dh, auth } },
      JSON.stringify(payload),
      { urgency: "high" }
    );
  } catch (err: any) {
    if (err.statusCode === 410 || err.statusCode === 404) {
      await storage.deletePushSubscription(endpoint);
    } else {
      console.error("Push error:", err.message);
    }
  }
}

export async function notifyAdmins(payload: PushPayload) {
  if (!VAPID_PUBLIC_KEY) return;
  const subs = await storage.getPushSubscriptionsByRole("admin");
  await Promise.all(subs.map((s) => sendToSubscription(s.endpoint, s.p256dh, s.auth, payload)));
}

export async function notifyClientByPhone(phone: string, payload: PushPayload) {
  if (!VAPID_PUBLIC_KEY) return;
  const subs = await storage.getPushSubscriptionsByRole("client");
  const clientSubs = subs.filter((s) => s.phone === phone);
  await Promise.all(clientSubs.map((s) => sendToSubscription(s.endpoint, s.p256dh, s.auth, payload)));
}
