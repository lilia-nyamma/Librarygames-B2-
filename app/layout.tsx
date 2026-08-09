import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "English Game Library",
  description: "Interactive B2 grammar games",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
