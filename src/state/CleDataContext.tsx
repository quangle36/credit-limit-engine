import {
  createContext,
  useContext,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction
} from "react";
import { formulas as mockFormulas, parameters as mockParameters } from "../data/mockData";
import type { Formula, Parameter } from "../types";

type CleDataContextValue = {
  formulas: Formula[];
  parameters: Parameter[];
  setFormulas: Dispatch<SetStateAction<Formula[]>>;
  setParameters: Dispatch<SetStateAction<Parameter[]>>;
};

const CleDataContext = createContext<CleDataContextValue | null>(null);

export function CleDataProvider({ children }: { children: ReactNode }) {
  const [parameters, setParameters] = useState<Parameter[]>(mockParameters);
  const [formulas, setFormulas] = useState<Formula[]>(mockFormulas);

  return (
    <CleDataContext.Provider value={{ formulas, parameters, setFormulas, setParameters }}>
      {children}
    </CleDataContext.Provider>
  );
}

export function useCleData() {
  const context = useContext(CleDataContext);

  if (!context) {
    throw new Error("useCleData must be used inside CleDataProvider");
  }

  return context;
}
