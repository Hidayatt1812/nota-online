import { createElement } from "react";
import { createRoot } from "react-dom/client";
import type { Invoice } from "@/types/invoice";
import { exportElementToPdf } from "./pdf";
import { InvoicePreview } from "@/components/invoice-preview";

/** A4 width at 96 DPI (px). */
const A4_PX = 794;

function nextFrame(): Promise<void> {
  return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
}

/** Ensure every <img> inside the container has finished decoding. */
async function waitForImages(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) =>
      img.complete && img.naturalWidth > 0
        ? Promise.resolve()
        : new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          })
    )
  );
}

/**
 * Render the invoice off-screen at full A4 size and export it as PDF.
 * Rendering off-screen (rather than capturing the on-screen, CSS-scaled
 * preview) guarantees a correctly-sized, high-resolution canvas.
 */
export async function exportInvoiceToPdf(invoice: Invoice, filename: string): Promise<void> {
  const holder = document.createElement("div");
  holder.style.cssText = `position:fixed;left:-10000px;top:0;width:${A4_PX}px;background:#ffffff;z-index:-1;pointer-events:none;`;
  document.body.appendChild(holder);

  const root = createRoot(holder);
  try {
    root.render(createElement(InvoicePreview, { invoice }));
    await nextFrame();
    const paper = holder.querySelector<HTMLElement>(".invoice-paper");
    if (!paper) throw new Error("Invoice element not found");
    await waitForImages(paper);
    await nextFrame();
    await exportElementToPdf(paper, { filename });
  } finally {
    root.unmount();
    holder.remove();
  }
}
