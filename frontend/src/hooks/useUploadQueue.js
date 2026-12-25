import { useState } from "react";
import { uploadMedia } from "../services/uploadService";

// Uploads files one after another and tracks the progress of each
export default function useUploadQueue(kind, onUploaded) {
  const [queue, setQueue] = useState([]); // { id, name, progress, error }

  const patch = (id, changes) =>
    setQueue((q) => q.map((item) => (item.id === id ? { ...item, ...changes } : item)));

  const upload = async (files) => {
    for (const file of files) {
      const id = crypto.randomUUID();
      setQueue((q) => [...q, { id, name: file.name, progress: 0 }]);
      try {
        const asset = await uploadMedia(file, kind, (progress) => patch(id, { progress }));
        onUploaded(asset, file);
        setQueue((q) => q.filter((item) => item.id !== id));
      } catch (err) {
        patch(id, { error: err.userMessage || err.message });
      }
    }
  };

  const dismiss = (id) => setQueue((q) => q.filter((item) => item.id !== id));

  return { queue, upload, dismiss, busy: queue.some((item) => !item.error) };
}