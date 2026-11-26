import Image from "next/image";

import { cn } from "./cn";
import logoSrc from "../assets/logo/dark-codelance.png";

type LogoProps = {
  className?: string;
};

export function Logo({ className }: LogoProps) {
  return (
    <Image
      src={logoSrc}
      alt="Codelance"
      width={1600}
      height={253}
      priority
      className={cn("h-full w-auto object-contain", className)}
    />
  );
}
