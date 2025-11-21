"use client";

import { useEffect } from "react";

/**
 * Custom hook to lock/unlock body scrollbar
 * @param lock - boolean to lock or unlock scrollbar
 */
export function useLockScrollbar(lock: boolean) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const originalStyle = window.getComputedStyle(document.body).overflow;

    if (lock) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = originalStyle;
    }

    return () => {
      document.body.style.overflow = originalStyle;
    };
  }, [lock]);
}
