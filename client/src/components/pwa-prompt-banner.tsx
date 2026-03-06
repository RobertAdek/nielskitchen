import { useState, useEffect } from "react";
import { X, Download, Bell, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { subscribeToPush, isPushSubscribed, isPushSupported } from "@/lib/push-notifications";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISSED_KEY = "nk_pwa_banner_dismissed";

export function PWAPromptBanner() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [canInstall, setCanInstall] = useState(false);
  const [canNotify, setCanNotify] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [notifyDone, setNotifyDone] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(DISMISSED_KEY) === "1") {
      setDismissed(true);
      return;
    }

    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
      setCanInstall(true);
    };
    window.addEventListener("beforeinstallprompt", handler);

    isPushSupported().then(async (supported) => {
      if (!supported) return;
      const subscribed = await isPushSubscribed();
      if (!subscribed) setCanNotify(true);
    });

    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const handleDismiss = () => {
    localStorage.setItem(DISMISSED_KEY, "1");
    setDismissed(true);
  };

  const handleInstall = async () => {
    if (!installPrompt) return;
    setInstalling(true);
    try {
      await installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === "accepted") {
        setCanInstall(false);
        setInstallPrompt(null);
        if (!canNotify) handleDismiss();
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleNotify = async () => {
    setNotifying(true);
    try {
      const ok = await subscribeToPush("client");
      if (ok) {
        setNotifyDone(true);
        setCanNotify(false);
        setTimeout(() => {
          if (!canInstall) handleDismiss();
        }, 2000);
      }
    } finally {
      setNotifying(false);
    }
  };

  if (dismissed || (!canInstall && !canNotify && !notifyDone)) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4 md:px-6 md:pb-6 pointer-events-none"
      data-testid="pwa-prompt-banner"
    >
      <div className="pointer-events-auto max-w-xl mx-auto rounded-2xl border border-[hsl(42_50%_35%/0.4)] bg-[hsl(0_0%_6%/0.97)] backdrop-blur-xl shadow-2xl shadow-black/60 overflow-hidden">
        <div className="flex items-start gap-3 px-4 py-3.5">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-[hsl(42_75%_50%)] to-[hsl(38_70%_40%)] flex items-center justify-center shrink-0 mt-0.5">
            <Smartphone className="h-5 w-5 text-[hsl(30_15%_10%)]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-serif font-semibold text-[hsl(40_20%_90%)] text-sm leading-tight">
              Get the Niels Kitchen App
            </p>
            <p className="text-xs text-[hsl(35_10%_55%)] mt-0.5 leading-relaxed">
              {canInstall && canNotify
                ? "Install for quick access and get notified about your orders."
                : canInstall
                ? "Add to your home screen for quick, one-tap access."
                : notifyDone
                ? "You're all set — we'll notify you about order updates."
                : "Get real-time updates on your orders and special offers."}
            </p>
            {!notifyDone && (
              <div className="flex flex-wrap gap-2 mt-2.5">
                {canInstall && (
                  <Button
                    size="sm"
                    onClick={handleInstall}
                    disabled={installing}
                    className="h-8 px-3 text-xs bg-gradient-to-r from-[hsl(42_75%_50%)] to-[hsl(38_70%_45%)] text-[hsl(30_15%_10%)] font-semibold hover:opacity-90"
                    data-testid="button-install-app"
                  >
                    <Download className="h-3.5 w-3.5 mr-1.5" />
                    {installing ? "Installing…" : "Install App"}
                  </Button>
                )}
                {canNotify && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleNotify}
                    disabled={notifying}
                    className="h-8 px-3 text-xs border-[hsl(42_50%_35%/0.5)] text-[hsl(42_60%_65%)] hover:bg-[hsl(42_30%_15%/0.3)]"
                    data-testid="button-enable-notifications"
                  >
                    <Bell className="h-3.5 w-3.5 mr-1.5" />
                    {notifying ? "Enabling…" : "Enable Notifications"}
                  </Button>
                )}
              </div>
            )}
          </div>
          <button
            onClick={handleDismiss}
            className="shrink-0 text-[hsl(35_10%_45%)] hover:text-[hsl(35_10%_65%)] transition-colors p-1 -mt-0.5 -mr-1"
            aria-label="Dismiss"
            data-testid="button-dismiss-pwa-banner"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        {notifyDone && (
          <div className="flex items-center gap-2 px-4 py-2 bg-green-500/10 border-t border-green-500/20">
            <Bell className="h-3.5 w-3.5 text-green-500 shrink-0" />
            <p className="text-xs text-green-400">Notifications enabled — you'll hear from us!</p>
          </div>
        )}
      </div>
    </div>
  );
}
