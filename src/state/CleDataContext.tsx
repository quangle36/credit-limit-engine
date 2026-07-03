import {
  useCallback,
  createContext,
  useContext,
  useEffect,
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

type CleDataState = {
  formulas: Formula[];
  parameters: Parameter[];
};

type StoredCleData = CleDataState & {
  version: number;
};

const CLE_STORAGE_KEY = "cle-demo-data";
const CLE_STORAGE_VERSION = 1;

function createSeedData(): CleDataState {
  return {
    formulas: mockFormulas.map((formula) => ({ ...formula })),
    parameters: mockParameters.map((parameter) => ({
      ...parameter,
      value: Array.isArray(parameter.value) ? [...parameter.value] : parameter.value
    }))
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStoredCleData(value: unknown): value is StoredCleData {
  if (!isRecord(value) || value.version !== CLE_STORAGE_VERSION) return false;
  if (!Array.isArray(value.parameters) || !Array.isArray(value.formulas)) return false;

  const hasValidParameters = value.parameters.every((parameter) =>
    isRecord(parameter)
    && typeof parameter.code === "string"
    && typeof parameter.name === "string"
    && (parameter.mode === "FIXED" || parameter.mode === "EXPRESSION")
  );
  const hasValidFormulas = value.formulas.every((formula) =>
    isRecord(formula)
    && typeof formula.code === "string"
    && typeof formula.name === "string"
    && typeof formula.expression === "string"
    && typeof formula.isActive === "boolean"
  );

  return hasValidParameters && hasValidFormulas;
}

function loadInitialData(): CleDataState {
  try {
    const storedValue = window.localStorage.getItem(CLE_STORAGE_KEY);
    if (!storedValue) return createSeedData();

    const parsedValue: unknown = JSON.parse(storedValue);
    if (isStoredCleData(parsedValue)) {
      return {
        formulas: parsedValue.formulas,
        parameters: parsedValue.parameters
      };
    }

    console.warn("CLE demo data is invalid or outdated. Restoring the current mock seed.");
  } catch (error) {
    console.error("Unable to read CLE demo data from localStorage.", error);
  }

  return createSeedData();
}

const CleDataContext = createContext<CleDataContextValue | null>(null);

export function CleDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CleDataState>(loadInitialData);

  const setParameters: Dispatch<SetStateAction<Parameter[]>> = useCallback((nextParameters) => {
    setData((current) => ({
      ...current,
      parameters: typeof nextParameters === "function"
        ? nextParameters(current.parameters)
        : nextParameters
    }));
  }, []);

  const setFormulas: Dispatch<SetStateAction<Formula[]>> = useCallback((nextFormulas) => {
    setData((current) => ({
      ...current,
      formulas: typeof nextFormulas === "function"
        ? nextFormulas(current.formulas)
        : nextFormulas
    }));
  }, []);

  useEffect(() => {
    try {
      const storedValue: StoredCleData = {
        version: CLE_STORAGE_VERSION,
        ...data
      };
      window.localStorage.setItem(CLE_STORAGE_KEY, JSON.stringify(storedValue));
    } catch (error) {
      console.error("Unable to save CLE demo data to localStorage.", error);
    }
  }, [data]);

  return (
    <CleDataContext.Provider value={{
      formulas: data.formulas,
      parameters: data.parameters,
      setFormulas,
      setParameters
    }}>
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
