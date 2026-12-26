import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
const cn = (value: string) => twMerge(clsx(value));
import * as Slot from "@radix-ui/react-slot";

const buttonVariants = cva(
  "inline-flex min-h-11 items-center gap-2 disabled:opacity-50",
  {
    variants: {
      variant: { default: "primary", ghost: "bg-transparent" },
      size: { default: "px-4", icon: "size-11" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
