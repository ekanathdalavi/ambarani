import { useState } from "react";
import CatalogManager from "../../components/admin/CatalogManager";
import CollectionProductsModal from "../../components/admin/CollectionProductsModal";
import { collectionsApi } from "../../services/adminService";

function ProductsAction({ item, reload }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="text-maroon underline">
        Manage products
      </button>
      {open && (
        <CollectionProductsModal
          collection={item}
          onClose={() => setOpen(false)}
          onSaved={() => {
            setOpen(false);
            reload();
          }}
        />
      )}
    </>
  );
}

export default function AdminCollections() {
  return (
    <CatalogManager
      title="Collections"
      singular="Collection"
      api={collectionsApi}
      mediaField="banner"
      mediaLabel="Collection banner"
      uploadKind="collection-banner"
      deleteWarning="The products stay in your shop. They are only removed from this collection."
      extraActions={(item, reload) => <ProductsAction key={item._id} item={item} reload={reload} />}
    />
  );
}