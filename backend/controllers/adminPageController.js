import { matchedData } from "express-validator";
import * as pages from "../services/pageService.js";

export const listPages = async (req, res) => {
  res.json({ success: true, data: { pages: await pages.listAdminPages() } });
};

export const getPage = async (req, res) => {
  res.json({ success: true, data: { page: await pages.getAdminPage(req.params.slug) } });
};

export const savePage = async (req, res) => {
  const { title, body, isPublished } = matchedData(req, { locations: ["body"] });
  const page = await pages.savePage(req.params.slug, { title, body, isPublished });
  res.json({
    success: true,
    message: isPublished ? "Page published" : "Draft saved",
    data: { page },
  });
};