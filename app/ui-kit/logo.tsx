import Image from "next/image";

import { cn } from "./cn";
import logoSrc from "../assets/logo/dark-codelance.png";

type LogoProps = {
  className?: string;
};

// `dark-codelance.png` is the light wordmark for the dark surface. Width and
// height are the intrinsic asset size; CSS scales it to 28px tall.
export function Logo({ className }: LogoProps) {
  return (
    <Image
      src={logoSrc}
      alt="Codelance"
      width={1600}
      height={253}
      sizes="177px"
      priority
      className={cn("ms-4 h-7 w-auto object-contain", className)}
    />
  );
}
