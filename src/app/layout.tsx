import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Carbon Platform — Track & Reduce Your Carbon Footprint",
  description: "AI-powered carbon emission tracking platform. Log your daily activities, visualize your footprint, and get personalized recommendations to reduce your environmental impact.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
