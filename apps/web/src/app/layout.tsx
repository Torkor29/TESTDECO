import "./globals.css";
import { AppShell } from "../components/AppShell";
import { Toaster } from "../components/Toaster";
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body><AppShell>{children}</AppShell><Toaster /></body></html>;
}
