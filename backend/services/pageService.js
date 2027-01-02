import Page, { PAGE_INFO, PAGE_SLUGS } from "../models/Page.js";
import { TEMPLATES } from "../data/pageTemplates.js";
import ApiError from "../utils/ApiError.js";

const MARKER = /\[DECIDE[^\]]*\]/gi;
export const countMarkers = (text) => (text.match(MARKER) ?? []).length;

function adminView(slug, doc) {
  const template = TEMPLATES[slug];
  return {
    slug,
    title: doc?.title ?? template.title,
    body: doc?.body ?? template.body,
    isPublished: doc?.isPublished ?? false,
    isTemplate: !doc,
    updatedAt: doc?.updatedAt ?? null,
    path: PAGE_INFO[slug].path,
  };
}

export async function listAdminPages() {
  const docs = await Page.find().lean();
  const bySlug = new Map(docs.map((d) => [d.slug, d]));
  return PAGE_SLUGS.map((slug) => {
    const doc = bySlug.get(slug);
    const view = adminView(slug, doc);
    return {
      slug,
      title: view.title,
      path: view.path,
      state: !doc ? "not_started" : doc.isPublished ? "published" : "draft",
      notes: countMarkers(view.body),
      updatedAt: view.updatedAt,
    };
  });
}

export async function getAdminPage(slug) {
  return adminView(slug, await Page.findOne({ slug }).lean());
}

export async function savePage(slug, { title, body, isPublished }) {
  const text = body.replace(/\r\n?/g, "\n");

  if (isPublished) {
    if (text.trim().length < 40) throw new ApiError(400, "Please write the page before publishing it.");
    const notes = countMarkers(text);
    if (notes > 0) {
      throw new ApiError(
        400,
        `This page still has ${notes} [DECIDE: ...] note${notes === 1 ? "" : "s"}. Replace ${notes === 1 ? "it" : "each one"} with your own text before publishing.`
      );
    }
  }

  const existing = await Page.findOne({ slug }).select("isPublished");
  const doc = await Page.findOneAndUpdate(
    { slug },
    {
      $set: {
        title,
        body: text,
        isPublished,
        ...(isPublished && !existing?.isPublished && { publishedAt: new Date() }),
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true, setDefaultsOnInsert: true }
  );
  return adminView(slug, doc.toObject());
}

export async function getPublicPage(slug) {
  const doc = await Page.findOne({ slug, isPublished: true }).lean();
  if (!doc) throw new ApiError(404, "Page not found");
  return { slug, title: doc.title, body: doc.body, updatedAt: doc.updatedAt };
}