export type Status =
  | "ACTIVE"
  | "INACTIVE"
  | "PENDING"
  | "SIMULATING";

export type Parameter = {
  code: string;
  name: string;
  group: string;
  dataType: string;
  status: Status;
  updatedAt: string;
  description: string;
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
