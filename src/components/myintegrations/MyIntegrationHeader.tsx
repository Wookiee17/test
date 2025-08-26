import { ArrowLeft, Plug } from 'lucide-react';

interface MyIntegrationHeaderProps {
  title: string;
  onBack?: () => void;
}

export default function MyIntegrationHeader({ title, onBack }: MyIntegrationHeaderProps) {
  return (
    <div className="h-14 border-b border-teams-border px-4 flex items-center justify-between bg-teams">
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            onClick={onBack}
            className="p-2 rounded-lg hover:bg-teams-hover teams-transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-teams-icon-hover flex items-center justify-center rounded-md">
            <Plug className="w-4 h-4 text-white" />
          </div>
          <h2 className="font-semibold">{title}</h2>
        </div>
      </div>
    </div>
  );
}
