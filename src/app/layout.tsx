import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BETA ICE ACADEMY — Sales Delivery Onboarding & Operational Training",
  description:
    "Platform pembelajaran, training SOP, simulasi kerja, evaluasi, dan laporan operasional Sales Delivery Beta Ice Tube.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#F5F8FC] text-[#172B4D] font-sans">
        {children}
      </body>
    </html>
  );
}
