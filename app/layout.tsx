import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CustomerService } from "@/components/customer-service";
import { getSiteConfig } from "@/lib/site-config";

const inter = Inter({ subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const site = await getSiteConfig();
  return {
    title: {
      default: site.slogan ? `${site.brandName} - ${site.slogan}` : site.brandName,
      template: `%s - ${site.brandName}`,
    },
    description: site.subSlogan || site.slogan,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const site = await getSiteConfig();

  return (
    <html lang="zh-CN" className="dark">
      <body className={inter.className}>
        {children}
        <CustomerService crispId={site.crispId || undefined} />
      </body>
    </html>
  );
}
