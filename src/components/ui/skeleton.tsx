import { Skeleton as FluentSkeleton } from "@fluentui/react-components"
import { cn } from "@/lib/utils"

function Skeleton({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <FluentSkeleton
      className={cn(
        "rounded-md bg-gray-200 dark:bg-slate-700",
        className
      )}
      {...props}
    >
      {children}
    </FluentSkeleton>
  )
}

export { Skeleton }
