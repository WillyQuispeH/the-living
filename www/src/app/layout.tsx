import type { Metadata, Viewport } from "next";
import { livingDisplay, montserrat } from "@/lib/fonts";
import { SITE_URL, site } from "@/lib/site";
import { StoreHydrator } from "@/stores/StoreHydrator";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { Newsletter } from "@/components/layout/Newsletter";
import { CookieBanner } from "@/components/layout/CookieBanner";
import { MobileShell } from "@/components/layout/MobileShell";
import { Toast } from "@/components/ui/Toast";
import "./globals.css";

const title = "The Living Co. — Propiedades Exclusivas en el Sector Oriente de Santiago";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s · The Living Co." },
  description: site.description,
  openGraph: {
    siteName: site.name,
    locale: "es_CL",
    type: "website",
    title,
    description: site.description,
    images: [site.ogImage],
  },
  twitter: { card: "summary_large_image", title, description: site.description, images: [site.ogImage] },
};

export const viewport: Viewport = {
  themeColor: "#141412",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-CL" className={`${montserrat.variable} ${livingDisplay.variable}`}>
      <body>
        <StoreHydrator />
        <SiteHeader />
        {children}
        <Newsletter />
        <SiteFooter />
        <MobileShell />
        <CookieBanner />
        <Toast />
      </body>
    </html>
  );
}
