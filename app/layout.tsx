import { Suspense, type ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";
import StoreProvider from "@/components/UI/StoreProvider";
import CartDrawer from "@/components/UI/CartDrawer";
import ShopChrome from "@/components/layout/ShopChrome";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import BottomNav from "@/components/layout/BottomNav";
import CookieBanner from "@/components/UI/CookieBanner";
import JsonLd from "@/components/UI/JsonLd";
import { CartProvider } from "@/lib/cart";
import { WishlistProvider } from "@/lib/wishlist";
import { getCategories } from "@/lib/catalog";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import { organization, website } from "@/lib/structuredData";

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — ${SITE_TAGLINE}`, template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_KE",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

async function HeaderWithData() {
  return <Header categories={await getCategories()} />;
}
async function FooterWithData() {
  return <Footer categories={await getCategories()} />;
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${onest.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <JsonLd data={[organization(), website()]} />
        <StoreProvider>
          <CartProvider>
            <WishlistProvider>
              <Suspense fallback={null}>
                <ShopChrome>
                  <Suspense fallback={<Header categories={[]} />}>
                    <HeaderWithData />
                  </Suspense>
                </ShopChrome>
              </Suspense>
              <div className="flex-1">{children}</div>
              <Suspense fallback={null}>
                <ShopChrome>
                  <Suspense fallback={null}>
                    <FooterWithData />
                  </Suspense>
                  <BottomNav />
                  <CartDrawer />
                </ShopChrome>
              </Suspense>
              <Toaster
                position="top-right"
                offset={{ top: 80 }}
                mobileOffset={{ top: 72 }}
                closeButton
              />
              <CookieBanner />
            </WishlistProvider>
          </CartProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
