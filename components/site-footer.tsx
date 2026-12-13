import ReactMarkdown from "react-markdown";

type SiteFooterProps = {
  copyright: string;
  contactInfo?: string;
  className?: string;
};

export function SiteFooter({ copyright, contactInfo, className }: SiteFooterProps) {
  return (
    <footer
      className={
        className ??
        "border-t py-12 text-center text-sm text-muted-foreground bg-muted/10"
      }
    >
      <div className="container mx-auto max-w-6xl px-4 space-y-4">
        <p>{copyright}</p>
        {contactInfo ? (
          <div className="prose prose-sm dark:prose-invert mx-auto opacity-80">
            <ReactMarkdown>{contactInfo}</ReactMarkdown>
          </div>
        ) : null}
      </div>
    </footer>
  );
}
