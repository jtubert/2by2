import type { Metadata } from "next";
import { Dosis } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const dosis = Dosis({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-dosis",
});

export const metadata: Metadata = {
  title: "2by2 - Collaborative Photo Sharing",
  description: "Create double-exposure photos with friends",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${dosis.variable} h-full`}>
      <body className="font-[family-name:var(--font-dosis)] antialiased bg-gray-100 min-h-full">
        <Providers>
          <div className="flex justify-center min-h-screen">
            <div className="w-full max-w-[430px] relative bg-gray-50 min-h-screen">
              {children}
            </div>
          </div>
        </Providers>
      </body>
    </html>
  );
}
