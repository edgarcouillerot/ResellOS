import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-accent-text shadow-[inset_0_1px_0_rgb(255_255_255/0.18),var(--shadow-md)] hover:bg-accent-hover",
        gold: "bg-[linear-gradient(180deg,#e2c27e,#b48a3a)] text-[#1d1608] shadow-[inset_0_1px_0_rgb(255_255_255/0.45),var(--shadow-gold)] hover:brightness-[1.04]",
        secondary: "border border-border bg-surface text-text shadow-sm hover:border-border-strong hover:bg-surface-hover",
        ghost: "text-muted hover:bg-surface-hover hover:text-text",
        danger: "bg-negative text-white shadow-sm hover:opacity-90",
      },
      size: {
        sm: "h-9 px-3 text-[13px]",
        md: "h-10 px-4",
        lg: "h-12 rounded-2xl px-6 text-[15px]",
        icon: "size-10",
      },
    },
    defaultVariants: { variant: "secondary", size: "md" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
