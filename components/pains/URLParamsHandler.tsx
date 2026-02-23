"use client";

import { useEffect } from "react";
import { useSearchParams, usePathname, useRouter } from "next/navigation";

interface URLParamsHandlerProps {
  handleOpenCreate: () => void;
  triggerFocus: (id: string) => void;
}

export function URLParamsHandler({
  handleOpenCreate,
  triggerFocus,
}: URLParamsHandlerProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const mode = searchParams.get("mode");
    const focusId = searchParams.get("focus");

    if (mode === "new" || focusId) {
      if (mode === "new") {
        setTimeout(() => handleOpenCreate(), 100);
      }

      if (focusId) {
        setTimeout(() => triggerFocus(focusId), 500);
      }

      // Quietly remove the query parameters from the URL
      // { scroll: false } prevents the browser from jumping to the top of the page
      router.replace(pathname, { scroll: false });
    }
  }, [searchParams, pathname, router, handleOpenCreate, triggerFocus]);

  return null; // This component doesn't render any UI
}
