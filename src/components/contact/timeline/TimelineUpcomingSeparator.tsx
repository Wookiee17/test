export default function TimelineUpcomingSeparator() {
  return (
    <div className="relative flex items-center my-3 px-3">
      <div className="flex-1 border-t border-solid border-muted-foreground/30" />
      <span className="mx-2 text-[10px] font-medium text-muted-foreground/60 whitespace-nowrap uppercase tracking-wide">
        Past
      </span>
      <div className="flex-1 border-t border-solid border-muted-foreground/30" />
    </div>
  );
}
