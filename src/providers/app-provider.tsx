import type { ReactNode } from "react";
import buildProvidersTree from "./build-provider-tree";

interface ProvidersWrapperProps {
  children: ReactNode;
}

export function AppProvider({ children }: ProvidersWrapperProps) {
  const ProvidersTree = buildProvidersTree([]);

  return <ProvidersTree>{children}</ProvidersTree>;
}
