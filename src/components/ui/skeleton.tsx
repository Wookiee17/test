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
        "rounded-md",
        className
      )}
      {...props}
    >
      {children}
    </FluentSkeleton>
  )
}

export { Skeleton }
