import { Playfair_Display, Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: {
    template: "%s | JD Music Entertainment",
    default: "JD Music Entertainment - Live Band & Digital Wedding Invitation",
  },
  description: "Vendor live band dan hiburan musik pernikahan premium terbaik di Bandung, Jakarta, Tasikmalaya. Dilengkapi paket bundling undangan digital eksklusif.",
  keywords: [
    "wedding band",
    "live music",
    "vendor musik pernikahan",
    "undangan digital",
    "live band bandung",
    "live band jakarta",
    "hiburan musik",
    "JD Music"
  ],
  authors: [{ name: "JD Music Entertainment" }],
  openGraph: {
    title: "JD Music Entertainment - Live Band & Digital Wedding Invitation",
    description: "Vendor hiburan musik pernikahan premium terbaik dengan layanan bundling undangan digital eksklusif.",
    url: "https://jdmusic.ent",
    siteName: "JD Music Entertainment",
    locale: "id_ID",
    type: "website"
  }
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
        {/* Global Page Wrapper */}
        <div className="relative z-10 flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
