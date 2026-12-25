import CatalogManager from "../../components/admin/CatalogManager";
import { categoriesApi } from "../../services/adminService";

export default function AdminCategories() {
  return (
    <CatalogManager
      title="Categories"
      singular="Category"
      api={categoriesApi}
      mediaField="image"
      mediaLabel="Category image"
      uploadKind="category-image"
      deleteWarning="A category that still has products cannot be deleted. Move the products first, or deactivate it instead."
    />
  );
}