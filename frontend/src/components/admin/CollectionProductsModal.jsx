import { useEffect, useMemo, useState } from "react";
import Button from "../Button";
import Loader from "../Loader";
import Modal from "../Modal";
import { collectionsApi, listProducts } from "../../services/adminService";
import { optimizedImage } from "../../utils/media";

async function loadAllProducts() {
  let page = 1;
  let all = [];
  while (true) {
    const result = await listProducts({ page, limit: 100 });
    all = all.concat(result.products);
    if (page >= result.pagination.totalPages) break;
    page += 1;
  }
  return all;
}

export default function CollectionProductsModal({ collection, onClose, onSaved }) {
  const [products, setProducts] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadAllProducts()
      .then((list) => {
        setProducts(list);
        setSelected(new Set(list.filter((p) => p.collections?.some((c) => c._id === collection._id)).map((p) => p._id)));
      })
      .catch((err) => setError(err.userMessage));
  }, [collection._id]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (products || []).filter((p) => !term || p.name.toLowerCase().includes(term));
  }, [products, search]);

  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const save = async () => {
    setSaving(true);
    setError("");
    try {
      await collectionsApi.setProducts(collection._id, [...selected]);
      onSaved();
    } catch (err) {
      setError(err.userMessage);
      setSaving(false);
    }
  };

  return (
    <Modal title={`Products in "${collection.name}"`} onClose={onClose} wide>
      {error && <p className="mb-3 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {!products ? (
        <Loader />
      ) : (
        <>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="mb-3 w-full rounded-lg border border-maroon/30 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold"
          />
          <ul className="max-h-[50vh] divide-y divide-gold/20 overflow-y-auto rounded-lg border border-gold/30 bg-white">
            {visible.map((p) => (
              <li key={p._id}>
                <label className="flex cursor-pointer items-center gap-3 p-3 hover:bg-cream/40">
                  <input type="checkbox" checked={selected.has(p._id)} onChange={() => toggle(p._id)} className="h-4 w-4 accent-maroon" />
                  {p.images?.[0] && (
                    <img src={optimizedImage(p.images[0].url, 80)} alt="" className="h-12 w-9 rounded object-cover" />
                  )}
                  <span className="text-sm">{p.name}</span>
                </label>
              </li>
            ))}
            {visible.length === 0 && <li className="p-4 text-center text-sm text-charcoal/60">No products found</li>}
          </ul>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-sm text-charcoal/70">{selected.size} selected</span>
            <div className="flex gap-3">
              <Button variant="outline" onClick={onClose}>Cancel</Button>
              <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}