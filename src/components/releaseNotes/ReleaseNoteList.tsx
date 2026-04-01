import { useMemo } from 'react';
import { Search, Plus, Pencil, Trash2, X } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { ReleaseNote } from '@/types';

interface ReleaseNoteListProps {
  notes: ReleaseNote[];
  isLoading: boolean;
  selectedNote: ReleaseNote | null;
  search: string;
  onSearchChange: (value: string) => void;
  onSelectNote: (note: ReleaseNote) => void;
  onAdd: () => void;
  onEdit: (note: ReleaseNote, e: React.MouseEvent) => void;
  onDelete: (note: ReleaseNote, e: React.MouseEvent) => void;
}

function ListSkeleton() {
  return (
    <>
      {[1, 2, 3, 4, 5].map(i => (
        <div key={i} className="px-4 py-3 border-b border-teams-divider">
          <Skeleton className="h-4 w-3/4 mb-2" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </>
  );
}

export default function ReleaseNoteList({
  notes,
  isLoading,
  selectedNote,
  search,
  onSearchChange,
  onSelectNote,
  onAdd,
  onEdit,
  onDelete,
}: ReleaseNoteListProps) {
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return q ? notes.filter(n => n.title.toLowerCase().includes(q) || n.version?.toLowerCase().includes(q)) : notes;
  }, [notes, search]);

  return (
    <div className="w-80 h-full bg-teams border-r border-teams-divider flex flex-col transition-all duration-300 ease-in-out">
      {/* Header */}
      <div className="p-4 flex justify-between items-center">
        <h2 className="text-[20px] font-semibold">Release Notes</h2>
        <button
          onClick={onAdd}
          className="w-8 h-8 rounded-md flex items-center justify-center teams-transition bg-teams-hover hover:bg-[#444791] hover:text-white"
          title="New release note"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Search */}
      <div className="px-4 mb-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search release notes..."
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            className="w-full h-9 pl-9 pr-10 rounded-md bg-teams-input text-sm border-0 focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover hover:text-white teams-transition"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading && notes.length === 0 ? (
          <ListSkeleton />
        ) : filtered.length === 0 ? (
          <div className="px-4 py-6 text-sm text-muted-foreground text-center">
            {search ? 'No results found' : 'No release notes yet'}
          </div>
        ) : (
          filtered.map(note => {
            const isSelected = selectedNote?.id === note.id;
            return (
              <div
                key={note.id}
                onClick={() => onSelectNote(note)}
                className={cn(
                  'px-4 py-3 cursor-pointer border-b border-teams-divider teams-transition relative group',
                  isSelected ? 'bg-teams-hover' : 'hover:bg-teams-hover'
                )}
              >
                {/* Left accent bar */}
                {isSelected && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#444791] rounded-r-sm" />
                )}

                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{note.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {note.version && (
                        <span className="bg-primary/10 text-primary px-1.5 py-0.5 rounded-full mr-1">
                          {note.version}
                        </span>
                      )}
                      {new Date(note.createdDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>

                  {/* Action buttons — shown on hover/selected */}
                  <div className={cn(
                    'flex items-center gap-1 shrink-0 teams-transition',
                    isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                  )}>
                    <button
                      onClick={e => onEdit(note, e)}
                      className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-teams-icon-hover hover:text-white teams-transition"
                      title="Edit"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={e => onDelete(note, e)}
                      className="w-6 h-6 rounded-md flex items-center justify-center bg-teams-hover hover:bg-red-500 hover:text-white teams-transition"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
