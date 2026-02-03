import { FileText } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  message?: string;
}

export default function EmptyState({
  title = "Nenhum PDF carregado",
  message = "Faça upload de arquivos PDF para começar",
}: EmptyStateProps) {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center pb-20 opacity-50">
      <div className="w-24 h-24 bg-slate-100 rounded-2xl flex items-center justify-center mb-4 text-slate-300">
        <FileText className="w-10 h-10" />
      </div>
      <h3 className="text-lg font-medium text-slate-500">{title}</h3>
      <p className="text-sm text-slate-400">{message}</p>
    </div>
  );
}
