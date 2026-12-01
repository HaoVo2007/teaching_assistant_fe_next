import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-28 w-full rounded-xl border-2 border-transparent bg-[#f7f7f7] px-4 py-3 text-[15px] font-medium transition-colors outline-none placeholder:font-normal placeholder:text-[#afafaf] focus-visible:border-secondary focus-visible:bg-card focus-visible:ring-3 focus-visible:ring-secondary/25 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-muted dark:placeholder:text-muted-foreground dark:focus-visible:bg-card dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
