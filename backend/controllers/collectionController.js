import * as service from "../services/collectionService.js";

export const getCollections = async (req, res) => {
  res.json({ success: true, data: { collections: await service.listActiveCollections() } });
};

export const getCollection = async (req, res) => {
  res.json({ success: true, data: { collection: await service.getActiveCollection(req.params.slug) } });
};