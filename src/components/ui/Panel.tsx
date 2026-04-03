import { X } from 'lucide-react';

interface PanelProps {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}

export default function Panel({ title, children, onClose }: PanelProps) {
  return (
    <div className="absolute top-14 left-14 bottom-4 w-80 z-10 bg-slate-900/90 backdrop-blur-lg rounded-xl border border-white/10 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h2 className="text-white font-semibold text-sm">{title}</h2>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 pb-24">{children}</div>
    </div>
  );
}
