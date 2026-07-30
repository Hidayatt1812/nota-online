"use client";

import { forwardRef, useEffect, useRef, useState } from "react";
import type { Invoice } from "@/types/invoice";
import { InvoicePreview } from "./invoice-preview";

/** A4 width at 96 DPI ≈ 793.7px */
const A4_PX = 793.7;

/**
 * Wraps the A4 InvoicePreview and scales it down (CSS transform) to fit the
 * available column width. The forwarded ref points at the *unscaled* paper
 * element, so PDF/print capture it at full resolution.
 */
export const InvoicePreviewPanel = forwardRef<HTMLDivElement, { invoice: Invoice }>(
  function InvoicePreviewPanel({ invoice }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);
    const [naturalHeight, setNaturalHeight] = useState(0);

    // Measure available width -> compute scale to fit A4 into the column.
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const update = () => {
        const width = el.getBoundingClientRect().width;
        // Ignore a 0 measurement (hidden column) so the last good scale sticks.
        if (width > 0) setScale(Math.min(1, width / A4_PX));
      };
      update();
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    // Observe the paper's natural (unscaled) height so the wrapper reserves
    // the correct scaled space as the invoice content grows/shrinks.
    useEffect(() => {
      const el = innerRef.current;
      if (!el) return;
      const ro = new ResizeObserver(() => setNaturalHeight(el.offsetHeight));
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    const paperHeight = naturalHeight * scale;

    return (
      <div ref={containerRef} className="w-full min-w-0">
        <div
          className="relative mx-auto"
          style={{ height: paperHeight || undefined, width: A4_PX * scale }}
        >
          <div
            ref={innerRef}
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              width: A4_PX,
              position: "absolute",
              top: 0,
              left: 0,
            }}
            className="rounded-lg shadow-[0_10px_40px_-12px_rgba(0,0,0,0.25)] ring-1 ring-black/5"
          >
            <InvoicePreview ref={ref} invoice={invoice} />
          </div>
        </div>
      </div>
    );
  }
);
