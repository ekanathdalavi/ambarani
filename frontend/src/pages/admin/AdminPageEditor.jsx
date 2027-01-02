import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink } from "lucide-react";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import Loader from "../../components/Loader";
import MarkdownContent from "../../components/MarkdownContent";
import { useToast } from "../../context/ToastContext";
import * as admin from "../../services/adminService";

const countNotes = (text) => (text.match(/\[DECIDE[^\]]*\]/gi) ?? []).length;

export default function AdminPageEditor() {
  const { slug } = useParams();
  const toast = useToast();
  const [page, setPage] = useState(null);
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [saved, setSaved] = useState({ title: "", text: "" });
  const [tab, setTab] = useState("write");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    admin
      .getPage(slug)
      .then((p) => {
        setPage(p);
        setTitle(p.title);
        setText(p.body);
        setSaved({ title: p.title, text: p.body });
      })
      .catch((err) => setLoadError(err.userMessage));
  }, [slug]);

  const dirty = Boolean(page) && (page.isTemplate || title !== saved.title || text !== saved.text);

  // Warn before leaving with unsaved work
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  if (loadError) return <p className="rounded bg-red-50 p-4 text-sm text-red-700">{loadError}</p>;
  if (!page) return <Loader />;

  const notes = countNotes(text);

  const save = async (isPublished) => {
    setBusy(true);
    setError("");
    try {
      const result = await admin.savePage(slug, { title: title.trim(), body: text, isPublished });
      setPage(result);
      setSaved({ title: result.title, text: result.body });
      toast.success(isPublished ? "Page published" : "Draft saved");
    } catch (err) {
      setError(err.fieldErrors?.body || err.fieldErrors?.title || err.userMessage);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setBusy(false);
    }
  };

  const tabBtn = (id, label) => (
    <button
      type="button"
      onClick={() => setTab(id)}
      aria-pressed={tab === id}
      className={`min-h-10 rounded-full px-5 text-sm ${tab === id ? "bg-maroon text-cream" : "border border-maroon/30 text-maroon"}`}
    >
      {label}
    </button>
  );

  return (
    <div className="space-y-5 pb-28">
      <div>
        <Link to="/admin/pages" className="inline-flex min-h-10 items-center gap-1 text-sm text-maroon">
          <ArrowLeft size={16} /> All pages
        </Link>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-3xl font-semibold text-maroon">{page.title}</h1>
          {page.isPublished && (
            <a href={page.path} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-maroon underline">
              View live page <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>

      {page.isTemplate && (
        <p className="rounded bg-amber-50 p-3 text-sm text-amber-800">
          This is a starter draft. Read it, replace every <strong>[DECIDE: ...]</strong> note with your own words, and adjust anything that does not fit your business. A lawyer or your CA should read the final text.
        </p>
      )}
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <FormField label="Page title" id="title" value={title} maxLength={120} onChange={(e) => setTitle(e.target.value)} />

      <div className="flex flex-wrap items-center gap-2">
        {tabBtn("write", "Write")}
        {tabBtn("preview", "Preview")}
        <span className={`ml-auto rounded-full px-3 py-1 text-xs font-medium ${notes > 0 ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"}`}>
          {notes > 0 ? `${notes} note${notes === 1 ? "" : "s"} left to fill in` : "No notes left"}
        </span>
      </div>

      {tab === "write" ? (
        <>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            spellCheck
            maxLength={20000}
            aria-label="Page text"
            className="min-h-[60vh] w-full rounded-lg border border-maroon/30 bg-white p-4 font-mono text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-gold"
          />
          <details className="rounded-lg border border-gold/40 bg-white p-4 text-sm">
            <summary className="cursor-pointer font-medium text-maroon">Formatting help</summary>
            <ul className="mt-3 space-y-1 text-charcoal/80">
              <li><code># Heading</code> is the page title, <code>## Heading</code> is a section heading</li>
              <li><code>**bold text**</code> makes text bold</li>
              <li><code>- item</code> at the start of a line makes a bullet list</li>
              <li><code>[words](https://example.com)</code> is a link to another website</li>
              <li><code>[Contact us](/contact)</code> is a link to a page on your own shop</li>
              <li>Leave an empty line between paragraphs</li>
            </ul>
          </details>
        </>
      ) : (
        <div className="rounded-lg border border-gold/40 bg-white p-5 md:p-8">
          <MarkdownContent>{text}</MarkdownContent>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/40 bg-ivory/95 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-end gap-3 px-4 sm:px-6 lg:px-8">
          {notes > 0 && <span className="mr-auto text-xs text-amber-800">Replace the notes to publish</span>}
          {dirty && notes === 0 && <span className="mr-auto text-xs text-charcoal/60">Unsaved changes</span>}
          {page.isPublished ? (
            <>
              <Button variant="outline" onClick={() => save(false)} disabled={busy}>Unpublish</Button>
              <Button onClick={() => save(true)} disabled={busy || notes > 0}>{busy ? "Saving..." : "Save changes"}</Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => save(false)} disabled={busy}>{busy ? "Saving..." : "Save draft"}</Button>
              <Button onClick={() => save(true)} disabled={busy || notes > 0}>Publish</Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}