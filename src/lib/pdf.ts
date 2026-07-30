/**
 * High-quality A4 PDF export.
 * Libraries are dynamically imported so they are only loaded when the user
 * actually exports (keeps the initial bundle small).
 */

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

export interface PdfOptions {
  filename: string;
  /** Rendering scale — higher = sharper text, larger file. */
  scale?: number;
}

export async function exportElementToPdf(
  element: HTMLElement,
  { filename, scale = 2 }: PdfOptions
): Promise<void> {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas-pro"),
    import("jspdf"),
  ]);

  const width = element.scrollWidth || element.offsetWidth || 794;
  const height = element.scrollHeight || element.offsetHeight || 1123;

  const canvas = await html2canvas(element, {
    scale,
    useCORS: true,
    logging: false,
    backgroundColor: "#ffffff",
    width,
    height,
    windowWidth: width,
    windowHeight: height,
  });

  if (!canvas.width || !canvas.height) {
    throw new Error("Failed to render the invoice (empty canvas)");
  }

  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  // Full image width fits the A4 page width; height scales proportionally.
  const imgWidth = A4_WIDTH_MM;
  const pageHeight = A4_HEIGHT_MM;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  const imgData = canvas.toDataURL("image/jpeg", 0.98);

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight, undefined, "FAST");
  heightLeft -= pageHeight;

  // Add additional pages by shifting the same tall image upward.
  while (heightLeft > 0.5) {
    position -= pageHeight;
    pdf.addPage();
    pdf.addImage(imgData, "JPEG", 0, position, imgWidth, imgHeight, undefined, "FAST");
    heightLeft -= pageHeight;
  }

  pdf.save(filename);
}
