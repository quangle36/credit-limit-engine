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
const CLE_STORAGE_VERSION = 15;
const LEGACY_CLE_STORAGE_VERSIONS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]);
const ACTIVE_FORMULA_CODE = "hm_ntb";

function lowercaseParameterReferences(expression: string) {
  return expression.replace(/@([A-Za-z_][A-Za-z0-9_]*)/g, (_, code: string) => `@${code.toLowerCase()}`);
}

function createSeedData(): CleDataState {
  return {
    formulas: mockFormulas.map((formula) => ({ ...formula })),
    parameters: mockParameters.map((parameter) => ({
      ...parameter,
      value: Array.isArray(parameter.value) ? [...parameter.value] : parameter.value
    }))
  };
}

function normalizeParameterGroups(parameters: Parameter[]): Parameter[] {
  return parameters.map((parameter) => {
    if (parameter.code === "hm_ntb") {
      return { ...parameter, group: "Final" };
    }

    if (parameter.code === "max_fa") {
      return { ...parameter, group: "Loan" };
    }

    if (parameter.group === "Derived" || parameter.code === "profession" || parameter.code === "income") {
      return { ...parameter, group: "Demographic" };
    }

    return parameter;
  });
}

function normalizeParameterCodes(parameters: Parameter[]): Parameter[] {
  return parameters.map((parameter) => ({
    ...parameter,
    code: parameter.code.toLowerCase(),
    ruleMapping: lowercaseParameterReferences(parameter.ruleMapping)
  }));
}

function normalizeMaxFaParameter(parameters: Parameter[]): Parameter[] {
  return parameters.map((parameter) => parameter.code === "max_fa"
    ? {
        ...parameter,
        mode: "EXPRESSION",
        value: null,
        ruleMapping: "MAX(@max_fa, @loan_amount)",
        updatedAt: "06/07/2026",
        description: "Giá trị lớn nhất giữa hạn mức FA hiện tại và số tiền vay.",
        effectiveFrom: "2026-07-06"
      }
    : parameter);
}

function normalizeAgeParameter(parameters: Parameter[]): Parameter[] {
  return parameters.map((parameter) => parameter.code === "age"
    ? {
        ...parameter,
        mode: "EXPRESSION",
        value: null,
        ruleMapping: "today.year - dob.year",
        updatedAt: "06/07/2026",
        description: "Tuổi khách hàng được tính từ năm hiện tại và năm sinh.",
        effectiveFrom: "2026-07-06"
      }
    : parameter);
}

function normalizeFormulaParameterReferences(formulas: Formula[]): Formula[] {
  return formulas.map((formula) => ({
    ...formula,
    expression: lowercaseParameterReferences(formula.expression),
    condition: lowercaseParameterReferences(formula.condition)
  }));
}

function activateHmNtbFormula(formulas: Formula[]): Formula[] {
  return formulas.map((formula) => {
    const isActive = formula.code === ACTIVE_FORMULA_CODE;

    return {
      ...formula,
      expression: isActive ? "@hm_demographic + @hm_document" : formula.expression,
      isActive,
      status: isActive ? "ACTIVE" : formula.status === "ACTIVE" ? "SIMULATING" : formula.status,
      schedule: isActive ? "Active" : formula.schedule === "Active" ? "Theo yêu cầu" : formula.schedule
    };
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStoredCleData(value: unknown): value is StoredCleData {
  if (
    !isRecord(value)
    || typeof value.version !== "number"
    || (value.version !== CLE_STORAGE_VERSION && !LEGACY_CLE_STORAGE_VERSIONS.has(value.version))
  ) return false;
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
      const isLegacyVersion = parsedValue.version !== CLE_STORAGE_VERSION;
      const migratedParameters = isLegacyVersion
        ? normalizeAgeParameter(normalizeMaxFaParameter(normalizeParameterCodes(parsedValue.parameters)))
        : parsedValue.parameters;
      const migratedFormulas = isLegacyVersion
        ? normalizeFormulaParameterReferences(parsedValue.formulas)
        : parsedValue.formulas;
      const migratedFormulaSeeds = isLegacyVersion
        ? [
            ...migratedFormulas,
            ...mockFormulas
              .filter((seedFormula) => !migratedFormulas.some((formula) => formula.code === seedFormula.code))
              .map((formula) => ({ ...formula }))
          ]
        : migratedFormulas;
      const formulas = isLegacyVersion
        ? activateHmNtbFormula(migratedFormulaSeeds)
        : migratedFormulaSeeds;
      const parameters = isLegacyVersion
        ? [
            ...migratedParameters,
            ...mockParameters
              .filter((seedParameter) => !migratedParameters.some((parameter) => parameter.code === seedParameter.code))
              .map((parameter) => ({
                ...parameter,
                value: Array.isArray(parameter.value) ? [...parameter.value] : parameter.value
              }))
          ]
        : migratedParameters;

      return {
        formulas,
        parameters: normalizeParameterGroups(parameters)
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
