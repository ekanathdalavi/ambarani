import { useCallback, useEffect, useState } from "react";
import * as account from "../services/accountService";

export default function useAddresses() {
  const [addresses, setAddresses] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setAddresses(await account.listAddresses());
      setError("");
    } catch (err) {
      setError(err.userMessage || "Could not load your addresses");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (id, payload) => {
    const address = id ? await account.updateAddress(id, payload) : await account.createAddress(payload);
    await load();
    return address;
  };
  const remove = async (id) => {
    await account.deleteAddress(id);
    await load();
  };
  const makeDefault = async (id) => {
    await account.setDefaultAddress(id);
    await load();
  };

  return { addresses, error, reload: load, save, remove, makeDefault };
}