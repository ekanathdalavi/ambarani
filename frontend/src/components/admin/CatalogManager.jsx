import { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Button from "../Button";
import ConfirmDialog from "../ConfirmDialog";
import FormField from "../FormField";
import Loader from "../Loader";
import Modal from "../Modal";
import { CheckboxField, TextAreaField } from "./Fields";
import ImageField from "./ImageField";
import { optimizedImage } from "../../utils/media";

function CatalogForm({ item, singular, mediaField, mediaLabel, uploadKind, onSave, onClose }) {
  const [form, setForm] = useState({
    name: item?.name || "",
    description: item?.description || "",
    isActive: item?.isActive ?? true,
  });
  const [media, setMedia] = useState(
    item?.[mediaField] ? { url: item[mediaField].url, publicId: item[mediaField].publicId } : null
  );
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSaving(true);
    try {
      await onSave({
        name: form.name.trim(),
        description: form.description.trim(),
        isActive: form.isActive,
        [mediaField]: media,
      });
    } catch (err) {
      setFieldErrors(err.fieldErrors || {});
      setError(Object.keys(err.fieldErrors || {}).length ? "" : err.userMessage);
      setSaving(false);
    }
  };

  return (
    <Modal title={item ? `Edit ${singular}` : `New ${singular}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <FormField label="Name" id="name" required value={form.name} error={fieldErrors.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        <TextAreaField label="Description (optional)" id="description" value={form.description} error={fieldErrors.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
        <ImageField label={mediaLabel} kind={uploadKind} value={media} onChange={setMedia} />
        <CheckboxField label="Active" hint="Inactive items are hidden from customers" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function CatalogManager({
  title,
  singular,
  api,
  mediaField,
  mediaLabel,
  uploadKind,
  deleteWarning,
  extraActions,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState(null); // null, "new", or an item
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setItems(await api.list());
      setError("");
    } catch (err) {
      setError(err.userMessage);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (payload) => {
    if (editing && editing !== "new") await api.update(editing._id, payload);
    else await api.create(payload);
    setEditing(null);
    setNotice(`${singular} saved`);
    await load();
  };

  const toggleActive = async (item) => {
    try {
      await api.update(item._id, { isActive: !item.isActive });
      await load();
    } catch (err) {
      setError(err.userMessage);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.remove(toDelete._id);
      setNotice(`${singular} deleted`);
      await load();
    } catch (err) {
      setError(err.userMessage);
    } finally {
      setBusy(false);
      setToDelete(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold text-maroon">{title}</h1>
        <Button onClick={() => setEditing("new")}>
          <Plus size={16} /> Add {singular}
        </Button>
      </div>

      {notice && <p className="mt-4 rounded bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
      {error && <p className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {loading ? (
        <Loader />
      ) : items.length === 0 ? (
        <p className="py-16 text-center text-charcoal/70">Nothing here yet. Add your first {singular.toLowerCase()}.</p>
      ) : (
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <li key={item._id} className="overflow-hidden rounded-lg border border-gold/40 bg-white">
              <div className="aspect-[4/3] bg-cream/40">
                {item[mediaField] ? (
                  <img src={optimizedImage(item[mediaField].url, 500)} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-charcoal/40">No image</div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-xl font-semibold text-maroon">{item.name}</h2>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${item.isActive ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-700"}`}>
                    {item.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-charcoal/60">{item.productCount} product(s)</p>
                {item.description && <p className="mt-2 line-clamp-2 text-sm text-charcoal/70">{item.description}</p>}

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                  <button type="button" onClick={() => setEditing(item)} className="text-maroon underline">Edit</button>
                  <button type="button" onClick={() => toggleActive(item)} className="text-maroon underline">
                    {item.isActive ? "Deactivate" : "Activate"}
                  </button>
                  {extraActions?.(item, load)}
                  <button type="button" onClick={() => setToDelete(item)} className="text-red-700 underline">Delete</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <CatalogForm
          item={editing === "new" ? null : editing}
          singular={singular}
          mediaField={mediaField}
          mediaLabel={mediaLabel}
          uploadKind={uploadKind}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title={`Delete ${singular.toLowerCase()}?`}
          message={`"${toDelete.name}" will be deleted. ${deleteWarning}`}
          confirmLabel="Delete"
          danger
          busy={busy}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}