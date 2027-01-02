import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Loader from "../../components/Loader";
import * as admin from "../../services/adminService";
import { formatDateTime } from "../../utils/orders";

const STATE = {
  published: ["Published", "bg-green-100 text-green-800"],
  draft: ["Draft", "bg-amber-100 text-amber-800"],
  not_started: ["Not started", "bg-gray-200 text-gray-700"],
};

export default function AdminPages() {
  const [pages, setPages] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    admin.listPages().then(setPages).catch((err) => setError(err.userMessage));
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-semibold text-maroon">Pages</h1>
      <p className="mt-2 max-w-2xl text-sm text-charcoal/70">
        About Us, FAQ and your policies. Each page starts as a draft with <strong>[DECIDE: ...]</strong> notes for things only you can decide.
        A page can only be published once every note is replaced. Until then, customers see a "coming soon" page.
      </p>

      {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!pages && !error ? (
        <Loader />
      ) : (
        <ul className="mt-6 space-y-3">
          {pages?.map((p) => {
            const [label, cls] = STATE[p.state];
            return (
              <li key={p.slug}>
                <Link to={`/admin/pages/${p.slug}`} className="block rounded-lg border border-gold/40 bg-white p-4 transition hover:shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-semibold text-maroon">{p.title}</h2>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${cls}`}>{label}</span>
                    </div>
                    <span className="text-sm text-maroon underline">{p.state === "not_started" ? "Start" : "Edit"}</span>
                  </div>
                  <p className="mt-1 text-xs text-charcoal/60">
                    {p.notes > 0 ? `${p.notes} note${p.notes === 1 ? "" : "s"} to fill in` : "No notes left"}
                    {p.updatedAt ? ` · edited ${formatDateTime(p.updatedAt)}` : ""}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}