import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Model Conversion Service",
  description: "Proxy API for /responses to /chat/completions conversion",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
