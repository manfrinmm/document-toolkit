export interface PDFPageItem {
  id: string;
  pageNumber: number;
  sourceFile: string;
  thumbnail: string;
  pdfDoc: Uint8Array<ArrayBuffer>;
  rotation: number;
}

export interface PDFFile {
  id: string;
  name: string;
  data: ArrayBuffer;
  pageCount: number;
}
