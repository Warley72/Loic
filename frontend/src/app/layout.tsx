import type { Metadata } from "next";
import { Indie_Flower } from "next/font/google";
import { Providers } from "./providers";

import "./globals.scss";

const indieFlower = Indie_Flower({
  weight: "400",
  variable: "--font-indie-flower",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Financial Platform",
    template: "%s | Financial Platform",
  },
  description: "Gestão financeira pessoal em um só lugar.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={indieFlower.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
