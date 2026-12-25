export const slugify = (text) =>
  String(text)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");

// Makes a slug that no other document uses: "kundan-set", then "kundan-set-2", and so on
export async function uniqueSlug(Model, text) {
  const base = slugify(text) || "item";
  let slug = base;
  let n = 1;
  while (await Model.exists({ slug })) {
    n += 1;
    slug = `${base}-${n}`;
  }
  return slug;
}