import ReactMarkdown from "react-markdown";
import { Link } from "react-router-dom";

const element = (Tag, className) =>
  // eslint-disable-next-line no-unused-vars
  function MarkdownElement({ node, ...props }) {
    return <Tag className={className} {...props} />;
  };

const linkClass = "text-maroon underline decoration-gold decoration-2 underline-offset-2 hover:text-gold-dark";

const components = {
  h1: element("h1", "mb-4 text-4xl font-semibold text-maroon md:text-5xl"),
  h2: element("h2", "mb-2 mt-8 text-2xl font-semibold text-maroon"),
  h3: element("h3", "mb-2 mt-6 text-xl font-semibold text-maroon"),
  p: element("p", "mb-4 text-[15px] leading-relaxed text-charcoal/85"),
  ul: element("ul", "mb-4 list-disc space-y-1 pl-6 text-[15px] leading-relaxed text-charcoal/85"),
  ol: element("ol", "mb-4 list-decimal space-y-1 pl-6 text-[15px] leading-relaxed text-charcoal/85"),
  li: element("li", ""),
  strong: element("strong", "font-semibold text-maroon"),
  blockquote: element("blockquote", "mb-4 border-l-4 border-gold pl-4 italic text-charcoal/80"),
  hr: element("hr", "my-8 border-gold/40"),
  img: () => null, // pictures are not allowed inside pages
  // eslint-disable-next-line no-unused-vars
  a: function MarkdownLink({ node, href = "", children }) {
    if (href.startsWith("/") && !href.startsWith("//")) {
      return <Link to={href} className={linkClass}>{children}</Link>;
    }
    const external = /^https?:/i.test(href);
    return (
      <a href={href} className={linkClass} {...(external && { target: "_blank", rel: "noreferrer noopener" })}>
        {children}
      </a>
    );
  },
};

export default function MarkdownContent({ children }) {
  return <ReactMarkdown components={components}>{children}</ReactMarkdown>;
}