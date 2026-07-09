import type { Parameter } from "@/types";

const SYSTEM_INPUT_PARAMETER_CODES = new Set([
  "age",
  "dob",
  "gender",
  "marital_status",
  "maritalstatus",
  "province_rs",
  "province",
  "education",
  "profession",
  "monthly_income",
  "income",
  "number_of_loans",
  "max_fa",
  "number_of_cash_loans",
  "total_payment",
  "total_principal_payment",
  "total_interest_payment",
  "total_outstanding_debt",
  "number_of_living_loans",
  "last_payment_date_loan",
  "current_odd_loan",
  "12m_odd_loan",
  "peak_odd_latest_loan",
  "living_emi_loan",
  "has_credit_card",
  "card_statuts",
  "card_status",
  "card_limit",
  "credit_card_balance",
  "last_payment_date_card",
  "current_odd_card",
  "12m_odd_card",
  "peak_odd_card",
  "no_of_col_negative_remark",
  "no_of_cun_hard_code",
  "blx",
  "bhyt",
  "cà vẹt xe",
  "hđlđ",
  "giấy phép kinh doanh",
  "cic_r18_group",
  "pcb_card_reject_no",
  "pcb_contract",
  "pcb_card_amount"
]);

export function isSystemInputParameterCode(code: string) {
  return SYSTEM_INPUT_PARAMETER_CODES.has(code.trim().normalize("NFC").toLocaleLowerCase("vi"));
}

export function getParameterGroups(parameter: Pick<Parameter, "code" | "group">) {
  const primaryGroup = parameter.group.trim() || "Khác";

  return isSystemInputParameterCode(parameter.code)
    ? [primaryGroup, "System"]
    : [primaryGroup];
}
