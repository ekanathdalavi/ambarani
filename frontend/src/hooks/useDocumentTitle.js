import { useEffect } from "react";

const DEFAULT = "AMBARANI – Heritage of Grace";

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | AMBARANI` : DEFAULT;
    return () => {
      document.title = DEFAULT;
    };
  }, [title]);
}