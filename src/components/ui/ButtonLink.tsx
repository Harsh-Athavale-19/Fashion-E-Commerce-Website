import Link from "next/link";
import { buttonStyles, ButtonVariant } from "./Button";

interface ButtonLinkProps {
  href: string;
  children: React.ReactNode;
  variant?: ButtonVariant;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  paddingX?: string;
  className?: string;
}

/** A link that LOOKS like a button. Use instead of <Link><Button/></Link>,
 *  which renders an invalid <a><button></button></a>. */
export default function ButtonLink({
  href,
  children,
  variant,
  leftIcon,
  rightIcon,
  fullWidth,
  paddingX,
  className,
}: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={buttonStyles({ variant, fullWidth, paddingX, className })}
    >
      {leftIcon && <span className="flex items-center">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="flex items-center">{rightIcon}</span>}
    </Link>
  );
}
