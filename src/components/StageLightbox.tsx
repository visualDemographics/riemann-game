import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface StageLightboxProps {
  readonly open: boolean;
  readonly title: string;
  readonly onClose: () => void;
  readonly children: ReactNode;
}

export function StageLightbox({ open, title, onClose, children }: StageLightboxProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#F7F4EC]/95 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} Fullscreen Stage`}
    >
      <div className="flex items-center justify-between border-b border-[#D8D2C5] bg-[#EFECE3] px-5 py-2.5">
        <span className="font-folio-mono text-xs uppercase tracking-wider text-[#1D4E89]">
          {title} · Fullscreen Plate
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[2px] border border-[#D8D2C5] bg-[#FCFBF7] px-3 py-1 font-folio-mono text-xs text-[#1A1917] hover:border-[#B07D2B]"
        >
          <X className="h-3.5 w-3.5" />
          Close (Esc)
        </button>
      </div>
      <div className="flex flex-1 items-center justify-center p-4 overflow-hidden">{children}</div>
    </div>
  );
}
