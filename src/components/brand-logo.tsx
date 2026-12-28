import Image from "next/image"
import { cn } from "@/lib/utils"

export function BrandLogo({ size = "compact" }: { size?: "compact" | "large" }) {
  const large = size === "large"

  return (
    <span className={cn("inline-flex items-center justify-center text-left", large ? "gap-3" : "gap-2")}>
      <Image
        src="/brand/mascot-logo.webp"
        alt=""
        width={large ? 94 : 72}
        height={large ? 94 : 72}
        className={cn("shrink-0 object-contain", large ? "size-[72px] sm:size-[94px]" : "size-[72px]")}
        preload
      />
      <span className={cn("block font-extrabold leading-[1.05] tracking-tight whitespace-nowrap", large ? "text-[23px] sm:text-[29px]" : "text-[21px]")}>
        <span className="block text-[#173e30]">Teaching</span>
        <span className="block text-[#b9502b]">Assistant</span>
      </span>
    </span>
  )
}
