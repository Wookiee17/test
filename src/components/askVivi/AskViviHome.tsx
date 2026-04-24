import { useState } from 'react';
import { Search, Plus, Send } from 'lucide-react';
import viviLogo from '@/assets/vivi-logo.png';
import { MeetingsPanel } from './home/MeetingsPanel';
import { CrmCardsRow } from './home/CrmCardsRow';
import { CrmPanel } from './home/CrmPanel';
import { useAgendaQuery } from './home/useAgendaQuery';

interface AskViviHomeProps {
  onSubmit: (question: string) => void;
}

const PROMPT_BUTTONS = [
  { label: 'Territory Buying Signals', prompt: 'Territory Buying Signals' },
  {
    label: 'Top & Focus Account Validation',
    prompt:
      'Top & Focus Account Validation: Validate my top and focus accounts for ICP fit, engagement quality, and deal readiness. Recommend which accounts to prioritize next and why.',
  },
  {
    label: 'Investor Network Mapping',
    prompt:
      'Investor Network Mapping: Map the investor network around this account/deal. Identify key investors, portfolio links, and potential introduction paths through shared connections.',
  },
];

export function AskViviHome({ onSubmit }: AskViviHomeProps) {
  const [value, setValue] = useState('');
  const { data: agendaData, isLoading: agendaLoading } = useAgendaQuery();

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue('');
  };

  return (
    <div className="flex-1 flex flex-col items-center px-3 sm:px-4 py-6 overflow-y-auto w-full animate-in fade-in">
      <div className="w-full flex flex-col items-center my-auto">
        {/* Vivi Logo + Title */}
        <div className="flex flex-col items-center justify-center text-muted-foreground mb-8">
          <img
            src={viviLogo}
            alt="Vivi"
            className="w-24 h-24 sm:w-32 sm:h-32 mb-6 sm:mb-8 object-contain"
          />
          <h2 className="text-xs sm:text-3xl font-semibold mb-3 sm:mb-4 text-foreground text-center">
            Hello from Vivi
          </h2>
          <p className="text-xs sm:text-lg text-center">
            Designed by Closers. Powered by AI.
          </p>
        </div>

        {/* Prompt Buttons */}
        <div className="w-full max-w-2xl mb-4 flex flex-wrap justify-center gap-2">
          {PROMPT_BUTTONS.map((btn) => (
            <button
              key={btn.label}
              type="button"
              onClick={() => onSubmit(btn.prompt)}
              className="px-4 py-2 rounded-full border border-input bg-muted/30 teams-transition hover:bg-muted text-sm"
            >
              {btn.label}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="w-full max-w-2xl rounded-2xl border border-input bg-card/60 backdrop-blur px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="h-9 w-9 rounded-lg bg-muted/60 flex items-center justify-center teams-transition hover:bg-muted"
              title="Search"
            >
              <Search className="h-4 w-4" />
            </button>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="Ask anything..."
              className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="h-9 w-9 rounded-lg flex items-center justify-center teams-transition hover:bg-muted"
                title="Attach"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                onClick={handleSubmit}
                disabled={!value.trim()}
                className="h-9 w-9 rounded-lg bg-[#6264A7] text-white flex items-center justify-center teams-transition disabled:opacity-50 disabled:cursor-not-allowed"
                title="Send"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* CRM Cards Row */}
        <div className="w-full max-w-2xl relative px-4 mt-6">
          <CrmCardsRow onCardClick={(name) => setValue(name)} agendaData={agendaData} agendaLoading={agendaLoading} />
        </div>

        {/* Content Panels */}
        <div className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          <div className="bg-card border rounded-xl p-3 flex flex-col gap-2 h-[276px] overflow-hidden">
            <h3 className="text-sm font-semibold text-foreground">Accounts</h3>
            <CrmPanel type="accounts" label="Accounts" agendaData={agendaData} agendaLoading={agendaLoading} />
          </div>
          <div className="bg-card border rounded-xl p-3 flex flex-col gap-2 h-[276px] overflow-hidden">
            <h3 className="text-sm font-semibold text-foreground">People</h3>
            <CrmPanel type="people" label="People" agendaData={agendaData} agendaLoading={agendaLoading} />
          </div>
          <div className="bg-card border rounded-xl p-3 flex flex-col gap-2 h-[276px] overflow-hidden">
            <h3 className="text-sm font-semibold text-foreground">Deals</h3>
            <CrmPanel type="deals" label="Deals" agendaData={agendaData} agendaLoading={agendaLoading} />
          </div>
          <div className="bg-card border rounded-xl p-3 flex flex-col gap-2 h-[276px] overflow-hidden">
            <h3 className="text-sm font-semibold text-foreground">Meetings</h3>
            <MeetingsPanel agendaData={agendaData} agendaLoading={agendaLoading} />
          </div>
        </div>
      </div>
    </div>
  );
}
