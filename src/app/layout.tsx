import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import "neth-web-ui-components/styles.css";
import "@/styles/globals.css";
import { PreferencesProvider } from "@/features/preferences/Preferences";
import { preferredLocale } from "@/features/preferences/locale";
import { Header } from "@/features/shell/Header";

export const metadata: Metadata = {
  title: { default: "Neth · Market intelligence", template: "%s · Neth" },
  description: "European electricity market intelligence and procurement briefings.",
  manifest: "/manifest.json",
  icons: { icon: "/icons/neth-192.png", apple: "/icons/neth-192.png" },
  appleWebApp: { capable: true, title: "Neth", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f6f5" },
    { media: "(prefers-color-scheme: dark)", color: "#090e0e" },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [jar, requestHeaders] = await Promise.all([cookies(), headers()]);
  const locale = preferredLocale(jar.get("neth-locale")?.value, requestHeaders.get("accept-language"));
  const saved = jar.get("neth-theme")?.value;
  const theme = saved === "light" || saved === "dark" ? saved : null;
  return <html lang={locale} data-theme={theme ?? undefined}><body>
    <PreferencesProvider initialLocale={locale} initialTheme={theme}><Header/>{children}</PreferencesProvider>
  </body></html>;
}
