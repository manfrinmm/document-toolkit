import { Loader2 } from "lucide-react";

interface LoadingSpinnerProps {
  message?: string;
}

export default function LoadingSpinner({
  message = "Processando...",
}: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <div className="w-12 h-12 flex items-center justify-center mb-4">
        <Loader2 className="w-8 h-8 text-neutral-900 animate-spin" />
      </div>
      <p className="text-sm font-medium text-neutral-500">{message}</p>
    </div>
  );
}
