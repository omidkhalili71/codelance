import type { ReactNode } from "react";

import { cn } from "./cn";

type ContainerProps = {
  className?: string;
  children: ReactNode;
};

export function Container({ className, children }: ContainerProps) {
  return (
    <div className={cn("mx-auto w-full max-w-shell px-2", className)}>
      {children}
    </div>
  );
}
