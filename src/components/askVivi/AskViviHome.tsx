import { useState } from 'react';
import { ChevronDoubleRightRegular } from '@fluentui/react-icons';
import { MeetingsPanel } from './home/MeetingsPanel';
import { CrmCardsRow } from './home/CrmCardsRow';
import { CrmPanel } from './home/CrmPanel';

interface AskViviHomeProps {
  onSubmit: (question: string) => void;
}


export function AskViviHome({ onSubmit }: AskViviHomeProps) {
  const [value, setValue] = useState('');

  const userInitial =
    (localStorage.getItem('email')?.[0] ?? 'U').toUpperCase();

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue('');
  };

  return (
    <div className="flex-1 flex flex-col items-center px-4 py-8 overflow-y-auto w-full animate-in fade-in">
      <div className="w-full max-w-5xl flex flex-col items-center gap-6">

        {/* User Avatar */}
        <div className="w-16 h-16 rounded-full bg-[#6264A7] text-white text-xl font-semibold flex items-center justify-center shadow-md">
          {userInitial}
        </div>

        {/* Input Bar */}
        <div className="w-full rounded-2xl border border-input bg-card/80 backdrop-blur px-4 py-3 flex items-center gap-3 shadow-sm">
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder="Ask Vivi anything…"
            className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
          />
          <button
            onClick={handleSubmit}
            disabled={!value.trim()}
            className="h-9 w-9 rounded-lg bg-[#444791] text-white flex items-center justify-center teams-transition disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#6264A7]"
            title="Send"
          >
            <ChevronDoubleRightRegular className="w-4 h-4" />
          </button>
        </div>

        {/* CRM Cards Row */}
        <div className="w-full relative px-4">
          <CrmCardsRow onCardClick={(name) => setValue(name)} />
        </div>

        {/* Content Panels */}
        <div className="w-full grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-card border rounded-xl p-3 flex flex-col gap-2 min-h-[200px]">
            <h3 className="text-sm font-semibold text-foreground">Accounts</h3>
            <CrmPanel type="accounts" label="Accounts" />
          </div>
          <div className="bg-card border rounded-xl p-3 flex flex-col gap-2 min-h-[200px]">
            <h3 className="text-sm font-semibold text-foreground">People</h3>
            <CrmPanel type="people" label="People" />
          </div>
          <div className="bg-card border rounded-xl p-3 flex flex-col gap-2 min-h-[200px]">
            <h3 className="text-sm font-semibold text-foreground">Deals</h3>
            <CrmPanel type="deals" label="Deals" />
          </div>
          <div className="bg-card border rounded-xl p-3 flex flex-col gap-2 min-h-[200px]">
            <h3 className="text-sm font-semibold text-foreground">Meetings</h3>
            <MeetingsPanel />
          </div>
        </div>

      </div>
    </div>
  );
}
