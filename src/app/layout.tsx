import type { Metadata } from "next";
import "./globals.css";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { CartProvider } from "@/context/CartContext";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { STORE_NAME, STORE_PHONE } from "@/lib/constants";

export const metadata: Metadata = {
  title: `${STORE_NAME} | Natural Certified Gemstones & Private Vault`,
  description: `Shop certified natural emeralds, rubies, sapphires, diamonds, aquamarines and rare collector gemstones at ${STORE_NAME}. Online ordering, viewing appointments, and daily vault listings. Contact: ${STORE_PHONE}.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#0A0C10] text-[#F5F2EB] antialiased selection:bg-[#C8A45D]/30 selection:text-[#F5F2EB]">
        <CurrencyProvider>
          <CartProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <WhatsAppFloat />
          </CartProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}
