import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import * as wishlistApi from "../services/wishlistService";
import { MAX_WISHLIST } from "../utils/cart";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const WishlistContext = createContext(null);
const KEY = "ambarani_wishlist";
const OBJECT_ID = /^[a-f\d]{24}$/i;

function loadGuest() {
  try {
    return (JSON.parse(localStorage.getItem(KEY)) || []).filter((id) => OBJECT_ID.test(id));
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const userId = user?._id ?? null;

  const [ids, setIds] = useState(loadGuest);
  const [syncedUser, setSyncedUser] = useState(null);
  const syncRef = useRef(null);

  const ready = !authLoading && (!userId || syncedUser === userId);

  useEffect(() => {
    if (!authLoading && !userId) localStorage.setItem(KEY, JSON.stringify(ids));
  }, [ids, userId, authLoading]);

  // On login: merge the saved pieces into the account. On logout: start empty.
  useEffect(() => {
    if (authLoading) return;

    if (userId) {
      if (syncRef.current === userId) return;
      syncRef.current = userId;
      (async () => {
        try {
          const guest = loadGuest();
          const serverIds = guest.length ? await wishlistApi.mergeWishlist(guest) : await wishlistApi.fetchWishlist();
          localStorage.removeItem(KEY);
          setIds(serverIds);
        } catch {
          toast.error("We could not load your wishlist");
        } finally {
          setSyncedUser(userId);
        }
      })();
    } else if (syncRef.current) {
      syncRef.current = null;
      localStorage.removeItem(KEY);
      setIds([]);
      setSyncedUser(null);
    }
  }, [userId, authLoading, toast]);

  const isWishlisted = useCallback((productId) => ids.includes(productId), [ids]);

  const toggleWishlist = useCallback(
    async (productId) => {
      const has = ids.includes(productId);
      if (!has && ids.length >= MAX_WISHLIST) {
        toast.error(`Your wishlist can hold up to ${MAX_WISHLIST} pieces`);
        return;
      }

      // Update the heart straight away, then confirm with the server
      setIds((prev) => (has ? prev.filter((id) => id !== productId) : [...prev, productId]));
      if (!has) toast.success("Saved to your wishlist");
      if (!userId) return;

      try {
        if (has) await wishlistApi.removeWishlistItem(productId);
        else await wishlistApi.addWishlistItem(productId);
      } catch (err) {
        setIds((prev) => (has ? [...prev, productId] : prev.filter((id) => id !== productId)));
        toast.error(err.userMessage || "Could not update your wishlist");
      }
    },
    [ids, userId, toast]
  );

  return (
    <WishlistContext.Provider value={{ ids, count: ids.length, ready, isWishlisted, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);