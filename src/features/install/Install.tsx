"use client";

import { useEffect, useState } from "react";
import { Button } from "neth-web-ui-components";
import { usePreferences } from "@/features/preferences/Preferences";

interface InstallPrompt extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const labels = {
  en: "Install Neth",
  es: "Instalar Neth",
  de: "Neth installieren",
  fr: "Installer Neth",
  it: "Installa Neth",
};

export function Install() {
  const { locale } = usePreferences();
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    if (!window.isSecureContext || !("serviceWorker" in navigator)) return;
    const onInstallPrompt = (event: Event) => {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    };
    const onInstalled = () => setPrompt(null);
    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    window.addEventListener("appinstalled", onInstalled);
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
      .catch(() => console.warn("The offline shell could not be registered."));
    return () => {
      window.removeEventListener("beforeinstallprompt", onInstallPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (!prompt) return null;
  async function install() {
    if (!prompt) return;
    setPrompt(null);
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch {
      console.warn("The browser install prompt could not be opened.");
    }
  }
  return <Button variant="secondary" title={labels[locale]} onClick={install}>{labels[locale]}</Button>;
}
