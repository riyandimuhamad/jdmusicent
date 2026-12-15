import { Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/site/Navbar";
import Footer from "@/components/site/Footer";
import RevealObserver from "@/components/site/RevealObserver";
import Analytics from "@/components/site/Analytics";
import ErrorReporter from "@/components/site/ErrorReporter";
import { SITE_URL } from "@/lib/site";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  // Variable font: one file covers every weight.
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: "%s | JD Music Entertainment",
    default: "JD Music Entertainment — Live Band & Undangan Digital Pernikahan",
  },
  description:
    "Vendor live band pernikahan, gala, dan acara korporat di Bandung, Jawa Barat, dan Jabodetabek. Lengkap dengan sound system serta 115 tema undangan digital berbudaya.",
  keywords: [
    "wedding band",
    "live music pernikahan",
    "vendor musik pernikahan bandung",
    "undangan digital pernikahan",
    "live band bandung",
    "live band jakarta",
    "hiburan musik acara",
    "JD Music Entertainment",
  ],
  authors: [{ name: "JD Music Entertainment" }],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "JD Music Entertainment — Live Band & Undangan Digital Pernikahan",
    description:
      "Live band pernikahan, gala, dan korporat dengan sound system lengkap serta 115 tema undangan digital Nusantara & internasional.",
    url: SITE_URL,
    siteName: "JD Music Entertainment",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "JD Music Entertainment — Live Band & Undangan Digital Pernikahan",
    description:
      "Live band pernikahan, gala, dan korporat di Bandung & Jabodetabek, lengkap dengan 115 tema undangan digital.",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${playfair.variable} ${poppins.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-navy-dark text-slate-200 font-sans selection:bg-gold/30 selection:text-white relative"
        suppressHydrationWarning
      >
        <a href="#konten" className="jd-skip">
          Lewati ke konten
        </a>
        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar />
          <main id="konten" tabIndex={-1} className="flex-grow focus:outline-none">{children}</main>
          <Footer />
          <RevealObserver />
          <Analytics />
          <ErrorReporter />
        </div>
      </body>
    </html>
  );
}
