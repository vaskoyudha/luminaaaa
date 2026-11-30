"use client";

import { createContext, type ReactNode, useContext, useState } from "react";

type SimulasiSelectionValue = {
  selectedId: string;
  setSelectedId: (id: string) => void;
};

const SimulasiSelectionContext = createContext<SimulasiSelectionValue | null>(
  null,
);

export function SimulasiSelectionProvider({
  initialId,
  children,
}: {
  initialId: string;
  children: ReactNode;
}) {
  const [selectedId, setSelectedId] = useState(initialId);
  return (
    <SimulasiSelectionContext.Provider value={{ selectedId, setSelectedId }}>
      {children}
    </SimulasiSelectionContext.Provider>
  );
}

export function useSimulasiSelection() {
  return useContext(SimulasiSelectionContext);
}
