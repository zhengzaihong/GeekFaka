import { Navbar } from "@/components/navbar";
import { StoreFront } from "@/components/store-front";
import { SiteFooter } from "@/components/site-footer";
import { prisma } from "@/lib/prisma";
import { Announcement } from "@/components/announcement";
import { getSiteConfig } from "@/lib/site-config";

export const dynamic = "force-dynamic";

export default async function Home() {
  let categoriesData: any[] = [];

  const site = await getSiteConfig();

  try {
    categoriesData = await prisma.category.findMany({
      orderBy: { priority: "desc" },
      include: {
        products: {
          where: { isActive: true },
          include: {
            _count: {
              select: { licenses: { where: { status: "AVAILABLE" } } }
            }
          }
        }
      }
    });
  } catch (error) {
    console.warn("Failed to fetch homepage data (likely during build):", error);
  }

  const categories = categoriesData.map(cat => ({
    id: cat.id,
    name: cat.name,
    products: cat.products.map((p: any) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price.toString(),
      stock: p._count.licenses
    }))
  }));

  return (
    <main className="min-h-screen bg-background dark text-foreground selection:bg-primary selection:text-primary-foreground flex flex-col">
      <Navbar brandName={site.brandName} logoUrl={site.logoUrl} />
      
      {/* Dynamic Announcement (Bar + Popup) */}
      <Announcement content={site.announcement || undefined} />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-10 pb-6">
        <div className="absolute top-1/2 left-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[100px]" />
        <div className="container mx-auto max-w-6xl px-4 text-center space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {site.slogan}
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg">
            {site.subSlogan}
          </p>
        </div>
      </section>

      {/* Product Section */}
      <section className="container mx-auto max-w-6xl px-4 pb-12 flex-1">
        <StoreFront categories={categories} />
      </section>

      <SiteFooter copyright={site.copyright} contactInfo={site.contactInfo} />
    </main>
  );
}
