"use client";

import { Toaster } from "sonner";

/** Every toast on the site (shop, auth, account, admin) uses the same dark pill; its CSS is in app/globals.css. */
export default function ToastProvider() {
  return (
    <Toaster
      position="bottom-center"
      theme="dark"
      offset={{ bottom: 28 }}
      mobileOffset={{ bottom: 20 }}
      toastOptions={{ className: "sps-pill", unstyled: false }}
    />
  );
}
