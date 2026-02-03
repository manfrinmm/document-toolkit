import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { PDFPageItem } from "../types";
import { Document, Page } from "react-pdf";
import { useState, useEffect, memo } from "react";
import { FileText, Loader2, Trash2, RotateCw } from "lucide-react";

interface PageCardProps {
  page: PDFPageItem;
  index: number;
  isOverlay?: boolean;
  onDelete: (pageId: string) => void;
  onRotate: (pageId: string) => void;
}

export const PageCard = memo(function PageCard({
  page,
  index,
  isOverlay = false,
  onDelete,
  onRotate,
}: PageCardProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);

  useEffect(() => {
    // Create a Blob URL for the PDF data
    // This prevents the "ArrayBuffer at index 0 is already detached" error
    // because we pass a URL string to the worker instead of transferring the buffer
    const blob = new Blob([page.pdfDoc], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPdfUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [page.pdfDoc]);

  return (
    <div
      className={`
        page-card group relative bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden select-none cursor-grab active:cursor-grabbing
        ${isOverlay ? "shadow-xl scale-105 cursor-grabbing z-50 ring-2 ring-blue-500" : ""}
      `}
    >
      {/* Top Bar with gradient overlay */}
      <div className="absolute top-0 left-0 right-0 h-10 bg-gradient-to-b from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-start justify-between p-2">
        <span className="bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
          Pág {index + 1}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(page.id);
          }}
          className="text-white hover:text-red-400 transition-colors bg-black/40 hover:bg-black/60 w-6 h-6 rounded flex items-center justify-center backdrop-blur-sm"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>

      {/* Preview Image Container */}
      <div className="aspect-3/4 w-full bg-slate-100 relative overflow-hidden flex items-center justify-center border-b border-slate-100">
        <div
          className="w-full h-full p-1.5 flex items-center justify-center"
          style={{
            transform: `rotate(${page.rotation || 0}deg)`,
            transition: "transform 0.3s ease",
          }}
        >
          <div className="w-full h-full bg-white shadow-sm border border-slate-100 flex items-center justify-center relative overflow-hidden">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-50">
                <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
              </div>
            )}

            {pdfUrl ? (
              <div className="flex items-center justify-center w-full h-full overflow-hidden">
                <Document
                  file={pdfUrl}
                  loading=""
                  className="flex items-center justify-center"
                  onLoadError={(error) => {
                    console.error("Error loading PDF:", error);
                    setIsLoading(false);
                  }}
                >
                  <Page
                    pageNumber={page.pageNumber}
                    width={180}
                    className="max-w-full max-h-full object-contain shadow-sm"
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    onLoadSuccess={() => setIsLoading(false)}
                    onLoadError={(error) => {
                      console.error("Error loading page:", error);
                      setIsLoading(false);
                    }}
                    loading=""
                  />
                </Document>
              </div>
            ) : (
              <div className="text-slate-300">
                <FileText className="w-8 h-8" />
              </div>
            )}
          </div>
        </div>

        {/* Rotate Button - Centered overlay on hover */}
        {!isOverlay && (
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRotate(page.id);
              }}
              className="pointer-events-auto w-10 h-10 bg-white rounded-full shadow-lg text-slate-700 hover:text-blue-600 hover:scale-110 transition-all transform flex items-center justify-center"
              title="Rotacionar"
            >
              <RotateCw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-white">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-5 h-5 rounded bg-red-50 text-red-500 flex items-center justify-center shrink-0">
            <FileText className="w-2.5 h-2.5" />
          </div>
          <p
            title={page.sourceFile}
            className="text-xs font-semibold text-slate-700 truncate"
          >
            {page.sourceFile}
          </p>
        </div>
        <p className="text-[10px] text-slate-400 pl-7">
          Página original: {page.pageNumber}
        </p>
      </div>
    </div>
  );
});

interface PageThumbnailProps {
  page: PDFPageItem;
  index: number;
  onDelete: (pageId: string) => void;
  onRotate: (pageId: string) => void;
}

export default function PageThumbnail({
  page,
  index,
  onDelete,
  onRotate,
}: PageThumbnailProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: page.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1, // Make it more transparent when dragging original
    touchAction: "none", // Important for touch devices/smoothness
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="group touch-none" // touch-none for better drag support
    >
      <PageCard
        page={page}
        index={index}
        onDelete={onDelete}
        onRotate={onRotate}
      />
    </div>
  );
}
