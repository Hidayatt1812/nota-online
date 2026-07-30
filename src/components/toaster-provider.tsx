"use client";

import { Toaster } from "react-hot-toast";

export function ToasterProvider() {
  return (
    <Toaster
      position="bottom-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: "var(--card)",
          color: "var(--foreground)",
          border: "1px solid var(--border)",
          borderRadius: "0.75rem",
          fontSize: "0.875rem",
          boxShadow: "0 10px 30px -12px rgba(0,0,0,0.35)",
        },
        success: { iconTheme: { primary: "var(--success)", secondary: "#fff" } },
        error: { iconTheme: { primary: "var(--danger)", secondary: "#fff" } },
      }}
    />
  );
}
