import { useEffect, useState } from "react";
import { getStoreInfo } from "../services/shopService";

let cache = null;
let inflight = null;

export default function useStoreInfo() {
  const [info, setInfo] = useState(cache);

  useEffect(() => {
    if (cache) return;
    inflight ??= getStoreInfo()
      .then((data) => (cache = data))
      .catch(() => null)
      .finally(() => {
        inflight = null;
      });
    inflight.then((data) => data && setInfo(data));
  }, []);

  return info;
}