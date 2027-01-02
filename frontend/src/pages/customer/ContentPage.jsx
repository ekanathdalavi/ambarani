import Container from "../../components/Container";
import ErrorState from "../../components/ErrorState";
import MarkdownContent from "../../components/MarkdownContent";
import StoreAddress from "../../components/StoreAddress";
import useApi from "../../hooks/useApi";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { getPage } from "../../services/shopService";
import ComingSoon from "./ComingSoon";

const LEGAL = ["shipping-policy", "return-policy", "privacy-policy", "terms"];

export default function ContentPage({ slug, fallbackTitle }) {
  const { data, error, status, retry } = useApi(() => getPage(slug), `page-${slug}`);
  useDocumentTitle(data?.title ?? fallbackTitle);

  // An unpublished page keeps showing the "coming soon" page
  if (status === 404) return <ComingSoon title={fallbackTitle} />;

  if (error && !data) {
    return (
      <Container className="py-10">
        <ErrorState message={error} onRetry={retry} />
      </Container>
    );
  }

  if (!data) {
    return (
      <Container className="py-12" aria-hidden="true">
        <div className="mx-auto max-w-3xl space-y-4">
          <div className="h-10 w-2/3 animate-pulse rounded bg-cream" />
          <div className="h-4 animate-pulse rounded bg-cream/70" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-cream/70" />
          <div className="h-4 w-4/6 animate-pulse rounded bg-cream/70" />
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-8 md:py-12">
      <article className="mx-auto max-w-3xl">
        <MarkdownContent>{data.body}</MarkdownContent>
        {LEGAL.includes(slug) && <StoreAddress variant="page" />}
        <p className="mt-8 text-xs text-charcoal/50">
          Last updated {new Date(data.updatedAt).toLocaleDateString("en-IN", { dateStyle: "long" })}
        </p>
      </article>
    </Container>
  );
}