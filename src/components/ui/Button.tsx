import { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "outline";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
  outline:
    "border border-border bg-transparent text-foreground hover:bg-surface",
};

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  paddingX?: string;
  className?: string;
}

/** Shared look for <Button> and <ButtonLink>. */
export function buttonStyles({
  variant = "primary",
  fullWidth = false,
  paddingX = "px-4",
  className = "",
}: ButtonStyleOptions = {}) {
  return `inline-flex h-12 items-center justify-center gap-2 rounded-lg ${paddingX} font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer ${fullWidth ? "w-full" : "w-fit"} ${variants[variant]} ${className}`;
}

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonStyleOptions {
  children: React.ReactNode;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export default function Button({
  variant,
  children,
  leftIcon,
  rightIcon,
  fullWidth,
  paddingX,
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={buttonStyles({ variant, fullWidth, paddingX, className })}
      {...props}
    >
      {leftIcon && <span className="flex items-center">{leftIcon}</span>}

      <span>{children}</span>

      {rightIcon && <span className="flex items-center">{rightIcon}</span>}
    </button>
  );
}
