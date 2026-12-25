import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, X } from "lucide-react";
import Button from "../../components/Button";
import FormField from "../../components/FormField";
import Loader from "../../components/Loader";
import { CheckboxField, SelectField, TextAreaField } from "../../components/admin/Fields";
import { ImageManager, VideoManager } from "../../components/admin/ProductMedia";
import useUploadQueue from "../../hooks/useUploadQueue";
import * as admin from "../../services/adminService";

const EMPTY = {
  name: "", description: "", category: "", collections: [],
  mrp: "", price: "", stock: "0", status: "available", material: "",
  specifications: [], images: [], videos: [],
  isFeatured: false, isNewArrival: false,
};

const STATUSES = [
  ["available", "Available"],
  ["out_of_stock", "Out of stock"],
  ["discontinued", "Discontinued"],
  ["hidden", "Hidden"],
];

function toForm(p) {
  return {
    name: p.name,
    description: p.description || "",
    category: p.category?._id || p.category || "",
    collections: (p.collections || []).map((c) => c._id || c),
    mrp: String(p.mrp),
    price: String(p.price),
    stock: String(p.stock),
    status: p.status,
    material: p.material || "",
    specifications: (p.specifications || []).map((s) => ({ label: s.label, value: s.value })),
    images: [...(p.images || [])]
      .sort((a, b) => a.order - b.order)
      .map((i) => ({ url: i.url, publicId: i.publicId, isPrimary: i.isPrimary })),
    videos: [...(p.videos || [])]
      .sort((a, b) => a.order - b.order)
      .map((v) => ({ url: v.url, publicId: v.publicId, title: v.title || "", duration: v.duration, format: v.format, thumbnailUrl: v.thumbnailUrl })),
    isFeatured: p.isFeatured,
    isNewArrival: p.isNewArrival,
  };
}

function toPayload(f) {
  return {
    name: f.name.trim(),
    description: f.description.trim(),
    category: f.category,
    collections: f.collections,
    mrp: Number(f.mrp),
    price: Number(f.price),
    stock: Number(f.stock),
    status: f.status,
    material: f.material.trim(),
    specifications: f.specifications.filter((s) => s.label.trim() && s.value.trim()),
    images: f.images,
    videos: f.videos.map((v) => ({
      url: v.url, publicId: v.publicId, title: v.title, duration: v.duration, format: v.format, thumbnailUrl: v.thumbnailUrl,
    })),
    isFeatured: f.isFeatured,
    isNewArrival: f.isNewArrival,
  };
}

function validate(f) {
  const e = {};
  const mrp = Number(f.mrp);
  const price = Number(f.price);
  const stock = Number(f.stock);
  if (f.name.trim().length < 2) e.name = "Enter the product name";
  if (!f.category) e.category = "Choose a category";
  if (!(mrp >= 1)) e.mrp = "Enter the original price";
  if (!(price >= 1)) e.price = "Enter the selling price";
  else if (price > mrp) e.price = "Selling price cannot be higher than the original price";
  if (f.stock === "" || !Number.isInteger(stock) || stock < 0) e.stock = "Stock must be a whole number, 0 or more";
  return e;
}

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    Promise.all([
      admin.listCategories(),
      admin.listCollections(),
      isEdit ? admin.getProduct(id) : Promise.resolve(null),
    ])
      .then(([cats, cols, product]) => {
        setCategories(cats);
        setCollections(cols);
        if (product) setForm(toForm(product));
      })
      .catch((err) => setError(err.userMessage))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const onText = (e) => setField(e.target.name, e.target.value);

  // Media managers hand us updater functions, so uploads and edits never overwrite each other
  const setImages = (updater) =>
    setForm((f) => ({ ...f, images: typeof updater === "function" ? updater(f.images) : updater }));
  const setVideos = (updater) =>
    setForm((f) => ({ ...f, videos: typeof updater === "function" ? updater(f.videos) : updater }));

  const imageUploads = useUploadQueue("product-image", (asset) =>
    setImages((list) => [...list, { url: asset.url, publicId: asset.publicId, isPrimary: list.length === 0 }])
  );
  const videoUploads = useUploadQueue("product-video", (asset, file) =>
    setVideos((list) => [
      ...list,
      {
        url: asset.url,
        publicId: asset.publicId,
        title: file.name.replace(/\.[^.]+$/, ""),
        duration: asset.duration,
        format: asset.format,
      },
    ])
  );
  const uploading = imageUploads.busy || videoUploads.busy;

  const discount =
    Number(form.mrp) > Number(form.price) && Number(form.price) > 0
      ? Math.round(((Number(form.mrp) - Number(form.price)) / Number(form.mrp)) * 100)
      : 0;

  const toggleCollection = (colId) =>
    setField(
      "collections",
      form.collections.includes(colId) ? form.collections.filter((c) => c !== colId) : [...form.collections, colId]
    );

  const setSpec = (i, key, value) =>
    setField("specifications", form.specifications.map((s, idx) => (idx === i ? { ...s, [key]: value } : s)));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const local = validate(form);
    setFieldErrors(local);
    if (Object.keys(local).length) {
      setError("Please fix the highlighted fields.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setSaving(true);
    try {
      const payload = toPayload(form);
      if (isEdit) await admin.updateProduct(id, payload);
      else await admin.createProduct(payload);
      navigate("/admin/products", { state: { notice: isEdit ? "Product updated" : "Product created" } });
    } catch (err) {
      const fields = err.fieldErrors || {};
      setFieldErrors(fields);
      setError(Object.keys(fields).length ? "Please fix the highlighted fields." : err.userMessage);
      window.scrollTo({ top: 0, behavior: "smooth" });
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <form onSubmit={submit} className="pb-24">
      <Link to="/admin/products" className="inline-flex items-center gap-1 text-sm text-maroon">
        <ArrowLeft size={16} /> Back to products
      </Link>
      <h1 className="mt-2 text-3xl font-semibold text-maroon">{isEdit ? "Edit Product" : "Add Product"}</h1>

      {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <section className="space-y-4 rounded-lg border border-gold/40 bg-white p-5">
            <h2 className="text-xl font-semibold text-maroon">Basic details</h2>
            <FormField label="Product name" id="name" name="name" required value={form.name} onChange={onText} error={fieldErrors.name} />
            <TextAreaField label="Description" id="description" name="description" value={form.description} onChange={onText} error={fieldErrors.description} />
            <FormField label="Material" id="material" name="material" placeholder="e.g. Antique gold-tone with kemp stones" value={form.material} onChange={onText} error={fieldErrors.material} />
          </section>

          <section className="rounded-lg border border-gold/40 bg-white p-5">
            <h2 className="text-xl font-semibold text-maroon">Photos</h2>
            <div className="mt-3">
              <ImageManager images={form.images} onChange={setImages} uploads={imageUploads} />
            </div>
            {fieldErrors.images && <p className="mt-2 text-xs text-red-700">{fieldErrors.images}</p>}
          </section>

          <section className="rounded-lg border border-gold/40 bg-white p-5">
            <h2 className="text-xl font-semibold text-maroon">Videos</h2>
            <div className="mt-3">
              <VideoManager videos={form.videos} onChange={setVideos} uploads={videoUploads} />
            </div>
            {fieldErrors.videos && <p className="mt-2 text-xs text-red-700">{fieldErrors.videos}</p>}
          </section>

          <section className="rounded-lg border border-gold/40 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-maroon">Specifications</h2>
              <button
                type="button"
                disabled={form.specifications.length >= 20}
                onClick={() => setField("specifications", [...form.specifications, { label: "", value: "" }])}
                className="inline-flex items-center gap-1 text-sm text-maroon underline disabled:opacity-40"
              >
                <Plus size={14} /> Add
              </button>
            </div>
            {form.specifications.length === 0 && (
              <p className="mt-2 text-xs text-charcoal/60">Optional, for example Length: 18 inch, Weight: 45 g, Closure: Adjustable dori.</p>
            )}
            <div className="mt-3 space-y-3">
              {form.specifications.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input aria-label="Specification name" placeholder="Name" value={s.label} maxLength={50} onChange={(e) => setSpec(i, "label", e.target.value)} className="w-1/3 rounded border border-maroon/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold" />
                  <input aria-label="Specification value" placeholder="Value" value={s.value} maxLength={200} onChange={(e) => setSpec(i, "value", e.target.value)} className="flex-1 rounded border border-maroon/30 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gold" />
                  <button type="button" aria-label="Remove specification" onClick={() => setField("specifications", form.specifications.filter((_, idx) => idx !== i))} className="text-red-700">
                    <X size={18} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="space-y-4 rounded-lg border border-gold/40 bg-white p-5">
            <h2 className="text-xl font-semibold text-maroon">Price and stock</h2>
            <FormField label="Original price (MRP, ₹)" id="mrp" name="mrp" type="number" min="1" step="1" required value={form.mrp} onChange={onText} error={fieldErrors.mrp} />
            <FormField label="Selling price (₹)" id="price" name="price" type="number" min="1" step="1" required value={form.price} onChange={onText} error={fieldErrors.price} />
            <p className="text-sm text-charcoal/70">
              Discount shown to customers: <strong className="text-maroon">{discount}%</strong>
            </p>
            <FormField label="Stock quantity" id="stock" name="stock" type="number" min="0" step="1" required value={form.stock} onChange={onText} error={fieldErrors.stock} />
          </section>

          <section className="space-y-4 rounded-lg border border-gold/40 bg-white p-5">
            <h2 className="text-xl font-semibold text-maroon">Availability</h2>
            <SelectField label="Status" id="status" name="status" value={form.status} onChange={onText} error={fieldErrors.status}>
              {STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </SelectField>
            <p className="text-xs text-charcoal/60">
              Stock 0 automatically becomes "Out of stock", and adding stock makes it "Available" again. Discontinued and Hidden products stay as you set them.
            </p>
          </section>

          <section className="space-y-4 rounded-lg border border-gold/40 bg-white p-5">
            <h2 className="text-xl font-semibold text-maroon">Organise</h2>
            <SelectField label="Category" id="category" name="category" value={form.category} onChange={onText} error={fieldErrors.category}>
              <option value="">Choose a category</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}{c.isActive ? "" : " (inactive)"}</option>)}
            </SelectField>

            <div>
              <span className="mb-2 block text-sm font-medium text-maroon">Collections</span>
              {collections.length === 0 && <p className="text-xs text-charcoal/60">No collections yet.</p>}
              <div className="space-y-2">
                {collections.map((c) => (
                  <label key={c._id} className="flex cursor-pointer items-center gap-2 text-sm">
                    <input type="checkbox" checked={form.collections.includes(c._id)} onChange={() => toggleCollection(c._id)} className="h-4 w-4 accent-maroon" />
                    {c.name}
                  </label>
                ))}
              </div>
            </div>

            <CheckboxField label="Featured product" hint="Shown in Featured Jewellery on the homepage" checked={form.isFeatured} onChange={(e) => setField("isFeatured", e.target.checked)} />
            <CheckboxField label="New arrival" hint="Shows a NEW badge and appears in New Arrivals" checked={form.isNewArrival} onChange={(e) => setField("isNewArrival", e.target.checked)} />
          </section>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gold/40 bg-ivory/95 py-3 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-3 px-4 sm:px-6 lg:px-8">
          {uploading && <span className="mr-auto text-xs text-charcoal/70">Wait for uploads to finish...</span>}
          <Button variant="outline" to="/admin/products">Cancel</Button>
          <Button type="submit" disabled={saving || uploading}>
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Product"}
          </Button>
        </div>
      </div>
    </form>
  );
}