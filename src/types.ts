export type Status =
  | "ACTIVE"
  | "INACTIVE"
  | "PENDING"
  | "SIMULATING";

export type ParameterDataType =
  | "Number"
  | "String"
  | "Boolean"
  | "String Array"
  | "Number Array"
  | "Date";

export type ParameterScalarValue = string | number | boolean | null;
export type ParameterValue = ParameterScalarValue | ParameterScalarValue[];
export type ParameterMode = "FIXED" | "EXPRESSION";

export type Parameter = {
  code: string;
  name: string;
  group: string;
  dataType: ParameterDataType;
  mode: ParameterMode;
  value: ParameterValue;
  status: Status;
  updatedAt: string;
  description: string;
  sourceProperty?: string;
  ruleMapping: string;
  effectiveFrom: string;
  createdBy?: string;
  updatedBy?: string;
};

export type Formula = {
  code: string;
  name: string;
  expression: string;
  version: string;
  status: Status;
  isActive: boolean;
  schedule: string;
  updatedAt: string;
  effectiveFrom: string;
  businessDescription: string;
  condition: string;
  createdBy?: string;
  updatedBy?: string;
};
