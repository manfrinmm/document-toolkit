import { PDFDocument, degrees } from "pdf-lib";
import type { PDFPageItem } from "../types";

export async function extractPagesFromPDF(file: File): Promise<PDFPageItem[]> {
  const arrayBuffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(arrayBuffer);
  const pageCount = pdfDoc.getPageCount();

  const pages: PDFPageItem[] = [];

  for (let i = 0; i < pageCount; i++) {
    // Create a NEW copy of the array buffer for each page to avoid detached buffer issues
    const pdfCopy = new Uint8Array(arrayBuffer).slice();

    pages.push({
      id: `${file.name}-page-${i + 1}-${Date.now()}-${Math.random()}`,
      pageNumber: i + 1,
      sourceFile: file.name,
      thumbnail: "", // Will be rendered by react-pdf
      pdfDoc: pdfCopy,
      rotation: 0, // Initialize rotation to 0
    });
  }

  return pages;
}

export async function mergePDFPages(pages: PDFPageItem[]): Promise<Blob> {
  const mergedPdf = await PDFDocument.create();

  // Group pages by source document to avoid loading same PDF multiple times
  const documentCache = new Map<string, PDFDocument>();

  for (const page of pages) {
    // Get or load the source PDF
    let sourcePdf = documentCache.get(page.sourceFile);

    if (!sourcePdf) {
      sourcePdf = await PDFDocument.load(page.pdfDoc);
      documentCache.set(page.sourceFile, sourcePdf);
    }

    // Copy the specific page (page numbers are 1-indexed, but array is 0-indexed)
    const [copiedPage] = await mergedPdf.copyPages(sourcePdf, [
      page.pageNumber - 1,
    ]);

    // Apply rotation if set
    if (page.rotation && page.rotation !== 0) {
      const currentRotation = copiedPage.getRotation().angle;
      copiedPage.setRotation(degrees(currentRotation + page.rotation));
    }

    mergedPdf.addPage(copiedPage);
  }

  const pdfBytes = await mergedPdf.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: "application/pdf" });
}

export function downloadPDF(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
