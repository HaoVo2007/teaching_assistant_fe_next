import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-[12px] border-2 border-transparent bg-clip-padding font-bold whitespace-nowrap transition-[transform,box-shadow,filter] duration-100 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none disabled:active:translate-y-0 aria-busy:pointer-events-none aria-busy:opacity-70 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-[#2FCB4E] text-white shadow-[0_4px_0_0_#249A3B] hover:brightness-105 active:not-aria-[haspopup]:translate-y-1 active:shadow-none",
        outline:
          "border-[#E4E7EC] bg-white text-[#2C2C2C] shadow-[0_4px_0_0_#E4E7EC] hover:bg-[#FAFAFA] active:not-aria-[haspopup]:translate-y-1 active:shadow-none",
        secondary:
          "bg-[#4C8DFF] text-white shadow-[0_4px_0_0_#3A74DB] hover:brightness-105 active:not-aria-[haspopup]:translate-y-1 active:shadow-none",
        ghost:
          "hover:bg-accent hover:text-accent-foreground aria-expanded:bg-accent aria-expanded:text-accent-foreground",
        destructive:
          "bg-destructive text-white shadow-[0_4px_0_0_var(--destructive-dark)] hover:brightness-105 active:not-aria-[haspopup]:translate-y-1 active:shadow-none",
        link: "text-info underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-11 gap-2 px-5 text-[15px] has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        xs: "h-8 gap-1 px-2.5 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-10 gap-1.5 px-3.5 text-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        lg: "h-12 gap-2 px-6 text-[15px] has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
        icon: "size-11",
        "icon-xs": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-10",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
