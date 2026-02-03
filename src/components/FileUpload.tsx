import { useCallback } from "react";
import { CloudUpload } from "lucide-react";

interface FileUploadProps {
  onFilesSelected: (files: File[]) => void;
  isProcessing: boolean;
}

export default function FileUpload({
  onFilesSelected,
  isProcessing,
}: FileUploadProps) {
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();

      if (isProcessing) return;

      const files = Array.from(e.dataTransfer.files).filter(
        (file) => file.type === "application/pdf",
      );

      if (files.length > 0) {
        onFilesSelected(files);
      }
    },
    [isProcessing, onFilesSelected],
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (isProcessing) return;

      const files = Array.from(e.target.files || []).filter(
        (file) => file.type === "application/pdf",
      );

      if (files.length > 0) {
        onFilesSelected(files);
      }
    },
    [isProcessing, onFilesSelected],
  );

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className={`
        group relative w-full h-40 rounded-2xl border-2 border-dashed overflow-hidden
        transition-all duration-300 ease-in-out
        flex flex-col items-center justify-center
        ${
          isProcessing
            ? "border-slate-200 bg-slate-50 cursor-not-allowed opacity-60"
            : "border-blue-300 bg-blue-50/30 hover:bg-blue-50 hover:border-blue-400 cursor-pointer"
        }
      `}
    >
      <input
        type="file"
        multiple
        accept="application/pdf"
        onChange={handleFileInput}
        disabled={isProcessing}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed z-20"
        id="file-upload"
      />

      <div className="flex flex-col items-center justify-center text-center z-10 pointer-events-none transform group-hover:scale-105 transition-transform duration-300">
        <div className="w-14 h-14 bg-white rounded-full shadow-md flex items-center justify-center mb-3 text-blue-500 group-hover:text-blue-600 group-hover:shadow-lg transition-all">
          <CloudUpload className="w-6 h-6" />
        </div>

        <h3 className="text-lg font-semibold text-slate-700">
          {isProcessing ? "Processando..." : "Arraste PDFs aqui"}
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          ou clique para selecionar arquivos do seu computador
        </p>
      </div>

      {/* Decorative Background Elements */}
      <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-blue-200/20 rounded-full blur-2xl"></div>
      <div className="absolute -right-10 -top-10 w-32 h-32 bg-purple-200/20 rounded-full blur-2xl"></div>
    </div>
  );
}
