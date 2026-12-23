"use client";

import { useEffect, type CSSProperties } from "react";
import { Toaster, toast } from "sonner";
import { takeFlash } from "@/lib/flash";

const COLORS = {
  fontFamily: "inherit",
  "--success-bg": "var(--color-sage-pale)",
  "--success-text": "var(--color-sage-ink)",
  "--success-border": "var(--color-sage-pale)",
  "--error-bg": "var(--color-danger-pale)",
  "--error-text": "var(--destructive)",
  "--error-border": "var(--color-danger-pale)",
} as CSSProperties;

/** Mount once, in the root layout. */
export function FlashToaster() {
  return (
    <>
      <Toaster position="top-center" richColors closeButton style={COLORS} />
      {/* After the Toaster, so that it is listening before the flash is sent. */}
      <ShowFlash />
    </>
  );
}

function ShowFlash() {
  useEffect(() => {
    const flash = takeFlash();
    if (flash) toast.success(flash.title, { description: flash.description, duration: 8000 });
  }, []);
  return null;
}
