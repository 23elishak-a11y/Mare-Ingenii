import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mare Ingenii — Private Article Studio",
  description: "A private, owner-authored knowledge workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
