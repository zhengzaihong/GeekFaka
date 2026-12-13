import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import ReactMarkdown from "react-markdown";
import { Metadata } from "next";
import { getSiteConfig } from "@/lib/site-config";

interface ArticlePageProps {
  params: {
    slug: string
  }
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const article = await prisma.article.findUnique({
    where: { slug: params.slug }
  });

  if (!article) return { title: "Not Found" };

  return {
    title: article.title,
  };
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const [article, site] = await Promise.all([
    prisma.article.findUnique({
      where: { slug: params.slug }
    }),
    getSiteConfig(),
  ]);

  if (!article || !article.isVisible) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-background dark text-foreground flex flex-col">
      <Navbar brandName={site.brandName} logoUrl={site.logoUrl} />
      
      <div className="container mx-auto max-w-3xl px-4 py-12 flex-1">
        <article className="prose prose-zinc dark:prose-invert max-w-none">
          <h1>{article.title}</h1>
          <div className="text-sm text-muted-foreground mb-8">
            更新于 {new Date(article.updatedAt).toLocaleDateString()}
          </div>
          <ReactMarkdown>{article.content || ""}</ReactMarkdown>
        </article>
      </div>

      <SiteFooter
        copyright={site.copyright}
        className="border-t py-8 text-center text-sm text-muted-foreground"
      />
    </main>
  );
}
