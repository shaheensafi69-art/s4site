import type { Metadata } from "next";
import { Cormorant_Garamond, Montserrat } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import MasterJsonLd from "@/components/MasterJsonLd";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const montserrat = Montserrat({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://s4hel.com"),
  title: {
    default: "S4 HEL Eyelash Serum UK | Swiss Clinical Peptide Formulation",
    template: "%s | S4 HEL London Atelier",
  },
  description:
    "Official United Kingdom Atelier for S4 HEL Eyelash Growth Serum. Swiss Cellular Myristoyl Pentapeptide-17, Biotin & Panax Ginseng. 100% Prostaglandin-Free. Complimentary Royal Mail Tracked 24 London dispatch.",
  keywords: [
    "S4 HEL Eyelash Serum",
    "S4 Beauty London",
    "Eyelash Growth Serum UK",
    "Prostaglandin Free Lash Serum",
    "Swiss Peptide Lash Growth",
    "Myristoyl Pentapeptide-17",
    "Biotin Eyelash Serum London",
    "Best Lash Serum UK",
    "SafiPay Beauty",
    "Safi International Capital",
    "Safi Academy",
    "Shaheen Safi",
    "Zev App",
    "S4 HEL Serum",
  ],
  authors: [{ name: "S4 Beauty London Atelier", url: "https://s4hel.com" }],
  creator: "Safi International Capital Ltd",
  publisher: "S4 Beauty",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "https://s4hel.com",
  },
  openGraph: {
    title: "S4 HEL Eyelash Serum UK | Swiss Clinical Peptide Formulation",
    description:
      "Natural Cellular Approach For Longer, Thicker & Denser Eyelashes. 100% Prostaglandin-Free. Dispatched from London UK.",
    url: "https://s4hel.com",
    siteName: "S4 HEL London Atelier",
    locale: "en_GB",
    type: "website",
    images: [
      {
        url: "/frames/frame_0180.webp",
        width: 1440,
        height: 1440,
        alt: "S4 HEL Eyelash Serum 3ml Apothecary Vessel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "S4 HEL Eyelash Serum UK | Swiss Clinical Peptide Formulation",
    description:
      "Swiss Cellular Peptide Eyelash Serum. 100% Prostaglandin-Free. Royal Mail Tracked 24 London Dispatch.",
    images: ["/frames/frame_0180.webp"],
  },
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  other: {
    "geo.region": "GB-LND",
    "geo.placename": "London, United Kingdom",
    "geo.position": "51.5074;-0.1278",
    ICBM: "51.5074, -0.1278",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-GB"
      className={`${cormorant.variable} ${montserrat.variable} h-full antialiased scroll-smooth`}
    >
      <head>
        <MasterJsonLd />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[#F8F8FA] text-[#1D1D1F] selection:bg-[#1D1D1F] selection:text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
