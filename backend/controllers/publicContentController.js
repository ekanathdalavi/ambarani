import { getPublicPage } from "../services/pageService.js";
import { publicStoreInfo } from "../services/settingsService.js";

export const getPage = async (req, res) => {
  const page = await getPublicPage(req.params.slug);
  res.set("Cache-Control", "public, max-age=60");
  res.json({ success: true, data: { page } });
};

export const getStoreInfo = async (req, res) => {
  res.set("Cache-Control", "public, max-age=60");
  res.json({ success: true, data: await publicStoreInfo() });
};