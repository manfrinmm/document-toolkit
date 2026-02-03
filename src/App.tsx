import { useState } from "react";
import type { PDFPageItem } from "./types";
import FileUpload from "./components/FileUpload";
import PageGrid from "./components/PageGrid";
import LoadingSpinner from "./components/LoadingSpinner";
import EmptyState from "./components/EmptyState";
import {
  extractPagesFromPDF,
  mergePDFPages,
  downloadPDF,
} from "./utils/pdfUtils";
import "./utils/pdfWorker";
import {
  FileText,
  RotateCcw,
  Download,
  Printer,
  Loader2,
  Layers,
  Minimize2,
  Wand2,
  Move,
} from "lucide-react";

function App() {
  const [pages, setPages] = useState<PDFPageItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  const handleFilesSelected = async (files: File[]) => {
    setIsProcessing(true);

    try {
      const allPages: PDFPageItem[] = [];

      // Extract pages from each PDF
      for (const file of files) {
        const extractedPages = await extractPagesFromPDF(file);
        allPages.push(...extractedPages);
      }

      setPages((prevPages) => [...prevPages, ...allPages]);
    } catch (error) {
      console.error("Error processing PDFs:", error);
      alert("Erro ao processar os PDFs. Verifique se os arquivos são válidos.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReorder = (reorderedPages: PDFPageItem[]) => {
    setPages(reorderedPages);
  };

  const handleExport = async () => {
    if (pages.length === 0) return;

    setIsExporting(true);

    try {
      const mergedPdfBlob = await mergePDFPages(pages);
      const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, "-")
        .slice(0, -5);
      downloadPDF(mergedPdfBlob, `merged-pdf-${timestamp}.pdf`);
    } catch (error) {
      console.error("Error exporting PDF:", error);
      alert("Erro ao exportar o PDF. Tente novamente.");
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = async () => {
    if (pages.length === 0) return;

    setIsPrinting(true);

    try {
      const mergedPdfBlob = await mergePDFPages(pages);
      const pdfUrl = URL.createObjectURL(mergedPdfBlob);

      const iframe = document.createElement("iframe");
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0";
      iframe.style.height = "0";
      iframe.style.border = "0";
      iframe.src = pdfUrl;

      document.body.appendChild(iframe);

      const printWindow = window.open(pdfUrl, "_blank");
      if (!printWindow) {
        alert("Por favor, desabilite o bloqueador de pop-ups para imprimir.");
      }
    } catch (error) {
      console.error("Error printing PDF:", error);
      alert("Erro ao preparar impressão.");
    } finally {
      setIsPrinting(false);
    }
  };

  const handleReset = () => {
    if (
      pages.length > 0 &&
      window.confirm("Deseja recomeçar e remover todas as páginas?")
    ) {
      setPages([]);
    }
  };

  const handleDeletePage = (pageId: string) => {
    if (window.confirm("Deseja remover esta página?")) {
      setPages((prevPages) => prevPages.filter((p) => p.id !== pageId));
    }
  };

  const handleRotatePage = (pageId: string) => {
    setPages((prevPages) =>
      prevPages.map((p) =>
        p.id === pageId ? { ...p, rotation: (p.rotation + 90) % 360 } : p,
      ),
    );
  };

  return (
    <div className="bg-slate-50 text-slate-800 h-screen overflow-hidden flex flex-col font-sans">
      {/* Header Section */}
      <header className="bg-white border-b border-slate-200 px-8 py-4  flex items-center justify-between shadow-sm z-20 shrink-0 h-18">
        <div className="flex items-center gap-3 ">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 leading-none">
              Gama PDF utils
            </h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              Reorganize e combine páginas de múltiplos PDFs
            </p>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Sidebar / Tools Panel */}
        <aside className="w-64 bg-white border-r border-slate-200 shrink-0 hidden lg:flex flex-col p-6 gap-6 z-10">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
              Ferramentas
            </h3>
            <div className="flex flex-col gap-2">
              <button className="flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg font-medium transition-colors border border-blue-100 text-sm">
                <Layers className="w-4 h-4" />
                <span>Organizar</span>
              </button>
              <button className="flex items-center justify-between px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors text-sm">
                <div className="flex items-center gap-3">
                  <Minimize2 className="w-4 h-4" />
                  <span>Comprimir</span>
                </div>
                <span className="text-[10px] bg-amber-100 text-amber-700 rounded-full px-1.5 py-0.5 font-semibold">
                  Em breve
                </span>
              </button>
              <button className="flex items-center justify-between px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg font-medium transition-colors text-sm">
                <div className="flex items-center gap-3">
                  <Wand2 className="w-4 h-4" />
                  <span>Converter</span>
                </div>
                <span className="text-[10px] bg-amber-100 text-amber-700 rounded-full px-1.5 py-0.5 font-semibold">
                  Em breve
                </span>
              </button>
            </div>
          </div>
        </aside>

        {/* Workspace Area */}
        <section className="flex-1 flex flex-col h-full bg-slate-50/50 relative">
          {/* Upload Zone */}
          <div className="flex-shrink-0 p-6 z-10 bg-white/80 backdrop-blur-sm sticky top-0 border-b border-slate-200 transition-all duration-300">
            <FileUpload
              onFilesSelected={handleFilesSelected}
              isProcessing={isProcessing}
            />
          </div>

          {/* Pages Grid Container */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-8">
            {isProcessing ? (
              <div className="h-full flex items-center justify-center">
                <LoadingSpinner message="Extraindo páginas..." />
              </div>
            ) : pages.length > 0 ? (
              <>
                {/* Status Bar */}
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                    Páginas do PDF
                    <span className="px-2.5 py-0.5 bg-slate-200 text-slate-600 text-xs rounded-full font-bold">
                      {pages.length}
                    </span>
                  </h2>
                  <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
                    <Move className="w-3 h-3" />
                    Arraste para reordenar
                  </span>
                </div>
                <PageGrid
                  pages={pages}
                  onReorder={handleReorder}
                  onDelete={handleDeletePage}
                  onRotate={handleRotatePage}
                />
              </>
            ) : (
              <EmptyState />
            )}
          </div>

          {/* Sticky Action Bar */}
          {pages.length > 0 && !isProcessing && (
            <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-20">
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleReset}
                    className="text-slate-500 hover:text-slate-700 text-sm font-medium flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span className="hidden sm:inline">Recomeçar</span>
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={handlePrint}
                    disabled={isPrinting}
                    className="px-5 py-2.5 rounded-lg border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    {isPrinting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Printer className="w-4 h-4" />
                    )}
                    <span>Imprimir</span>
                  </button>
                  <button
                    onClick={handleExport}
                    disabled={isExporting}
                    className="px-6 py-2.5 rounded-lg bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-200 transition-all flex items-center gap-2 shadow-md transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:transform-none"
                  >
                    {isExporting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Baixar PDF Combinado</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
