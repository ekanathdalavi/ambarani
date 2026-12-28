import { useState } from "react";
import { Plus } from "lucide-react";
import AddressFormModal from "./AddressFormModal";
import AddressText from "./AddressText";
import Button from "./Button";
import ConfirmDialog from "./ConfirmDialog";
import ErrorState from "./ErrorState";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useAddresses from "../hooks/useAddresses";

const MAX_ADDRESSES = 10;

export default function AddressBook() {
  const { user } = useAuth();
  const toast = useToast();
  const { addresses, error, reload, save, remove, makeDefault } = useAddresses();
  const [editing, setEditing] = useState(null); // null, "new", or an address
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (action, message) => {
    try {
      await action();
      if (message) toast.success(message);
    } catch (err) {
      toast.error(err.userMessage || "Something went wrong");
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    await run(() => remove(toDelete._id), "Address deleted");
    setBusy(false);
    setToDelete(null);
  };

  return (
    <section className="rounded-lg border border-gold/40 bg-white p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-maroon">Saved addresses</h2>
        {addresses && addresses.length < MAX_ADDRESSES && (
          <Button variant="outline" className="min-h-10 px-4 py-1.5" onClick={() => setEditing("new")}>
            <Plus size={16} /> Add
          </Button>
        )}
      </div>

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !addresses ? (
        <div className="mt-4 h-24 animate-pulse rounded bg-cream/70" />
      ) : addresses.length === 0 ? (
        <p className="mt-4 text-sm text-charcoal/70">No saved addresses yet. Add one to check out faster.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {addresses.map((a) => (
            <li key={a._id} className="rounded-lg border border-gold/30 p-4">
              <AddressText address={a} />
              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                <button type="button" onClick={() => setEditing(a)} className="min-h-10 text-maroon underline">Edit</button>
                {!a.isDefault && (
                  <button type="button" onClick={() => run(() => makeDefault(a._id), "Default address updated")} className="min-h-10 text-maroon underline">
                    Set as default
                  </button>
                )}
                <button type="button" onClick={() => setToDelete(a)} className="min-h-10 text-red-700 underline">Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <AddressFormModal
          address={editing === "new" ? null : editing}
          isFirst={editing === "new" && addresses?.length === 0}
          defaultName={user?.name}
          defaultPhone={user?.phone}
          onSave={async (payload) => {
            await save(editing === "new" ? null : editing._id, payload);
            setEditing(null);
            toast.success("Address saved");
          }}
          onClose={() => setEditing(null)}
        />
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this address?"
          message="Your past orders keep their delivery details. Only this saved address is removed."
          confirmLabel="Delete"
          danger
          busy={busy}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </section>
  );
}