import type { Formula, Parameter } from "../types";

export const parameters: Parameter[] = [
  {
    code: "age",
    name: "Tuổi khách hàng",
    group: "Demographic",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "18/06/2026",
    description: "Tuổi khách hàng tại thời điểm thẩm định.",
    ruleMapping: "CUSTOMER.AGE",
    effectiveFrom: "2026-01-01"
  },
  {
    code: "monthly_income",
    name: "Thu nhập hàng tháng",
    group: "Income",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "17/06/2026",
    description: "Thu nhập bình quân tháng đã xác minh.",
    ruleMapping: "INCOME.MONTHLY_VERIFIED",
    effectiveFrom: "2026-01-01"
  },
  {
    code: "total_outstanding_debt",
    name: "Tổng dư nợ hiện tại",
    group: "Debt",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "16/06/2026",
    description: "Tổng dư nợ tại CIC và nội bộ.",
    ruleMapping: "CIC.TOTAL_OUTSTANDING",
    effectiveFrom: "2026-02-01"
  },
  {
    code: "existing_emi",
    name: "Khoản trả góp hiện hữu",
    group: "Debt",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "14/06/2026",
    description: "Tổng EMI đang hoạt động.",
    ruleMapping: "LOAN.ACTIVE_EMI",
    effectiveFrom: "2026-03-01"
  },
  {
    code: "cic_score",
    name: "Điểm CIC",
    group: "Risk",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "12/06/2026",
    description: "Điểm tín dụng lấy từ CIC.",
    ruleMapping: "CIC.SCORE",
    effectiveFrom: "2026-01-15"
  },
  {
    code: "no_of_col_negative_remark",
    name: "Số ghi chú tiêu cực",
    group: "Risk",
    dataType: "Number",
    status: "PENDING",
    updatedAt: "10/06/2026",
    description: "Số remark tiêu cực từ hệ thống collection.",
    ruleMapping: "COLLECTION.NEGATIVE_REMARK_COUNT",
    effectiveFrom: "2026-06-20"
  },
  {
    code: "card_limit",
    name: "Hạn mức thẻ",
    group: "Limit",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "08/06/2026",
    description: "Hạn mức thẻ tín dụng hiện hữu.",
    ruleMapping: "CARD.CURRENT_LIMIT",
    effectiveFrom: "2026-04-01"
  },
  {
    code: "max_fa",
    name: "Số tiền tài trợ tối đa",
    group: "Limit",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "04/06/2026",
    description: "Ngưỡng FA tối đa theo chính sách.",
    ruleMapping: "POLICY.MAX_FINANCE_AMOUNT",
    effectiveFrom: "2026-01-01"
  },
  {
    code: "marital_status",
    name: "Tình trạng hôn nhân",
    group: "Demographic",
    dataType: "String",
    status: "SIMULATING",
    updatedAt: "01/06/2026",
    description: "Tình trạng hôn nhân khai báo.",
    ruleMapping: "CUSTOMER.MARITAL_STATUS",
    effectiveFrom: "2026-01-01"
  },
  {
    code: "profession",
    name: "Nghề nghiệp",
    group: "Employment",
    dataType: "String",
    status: "ACTIVE",
    updatedAt: "30/05/2026",
    description: "Nhóm nghề nghiệp chính của khách hàng.",
    ruleMapping: "CUSTOMER.PROFESSION",
    effectiveFrom: "2026-01-01"
  }
];

export const formulas: Formula[] = [
  {
    code: "LIMIT_STD_001",
    name: "Hạn mức tiêu chuẩn",
    expression: "base_score + cic_score_band + income_band",
    version: "v2.3",
    status: "ACTIVE",
    isActive: true,
    schedule: "01/07/2026",
    updatedAt: "18/06/2026",
    effectiveFrom: "2026-07-01",
    businessDescription: "Công thức hạn mức chuẩn cho khách hàng cá nhân.",
    condition: "product_type in ('PL', 'CL') and customer_type = 'IND'"
  },
  {
    code: "LIMIT_RISK_ADJ_002",
    name: "Điều chỉnh theo rủi ro",
    expression: "limit_base * risk_multiplier",
    version: "v1.8",
    status: "SIMULATING",
    isActive: false,
    schedule: "Draft",
    updatedAt: "17/06/2026",
    effectiveFrom: "2026-07-15",
    businessDescription: "Điều chỉnh hạn mức theo bậc rủi ro.",
    condition: "risk_flag != 'BLOCK'"
  },
  {
    code: "CARD_LIMIT_RULE_003",
    name: "Quy tắc hạn mức thẻ",
    expression: "min(card_limit, max_fa)",
    version: "v1.2",
    status: "ACTIVE",
    isActive: false,
    schedule: "Active",
    updatedAt: "16/06/2026",
    effectiveFrom: "2026-06-01",
    businessDescription: "Giới hạn hạn mức thẻ theo FA tối đa.",
    condition: "product_type = 'CARD'"
  },
  {
    code: "REPEAT_LOAN_RULE_004",
    name: "Khách hàng vay lại",
    expression: "base_limit + loyalty_bonus",
    version: "v3.0",
    status: "SIMULATING",
    isActive: false,
    schedule: "Draft",
    updatedAt: "15/06/2026",
    effectiveFrom: "2026-08-01",
    businessDescription: "Ưu đãi hạn mức cho khách hàng vay lại tốt.",
    condition: "repeat_customer = true and dpd_12m = 0"
  },
  {
    code: "CIC_R18_BLOCK_005",
    name: "Chặn CIC nhóm R18",
    expression: "if cic_group = 'R18' then BLOCK",
    version: "v1.0",
    status: "ACTIVE",
    isActive: false,
    schedule: "Active",
    updatedAt: "13/06/2026",
    effectiveFrom: "2026-05-01",
    businessDescription: "Chặn các hồ sơ thuộc nhóm CIC rủi ro cao.",
    condition: "cic_group = 'R18'"
  },
  {
    code: "INCOME_BAND_RULE_006",
    name: "Band thu nhập",
    expression: "map(monthly_income, income_band_table)",
    version: "v2.1",
    status: "SIMULATING",
    isActive: false,
    schedule: "Draft",
    updatedAt: "11/06/2026",
    effectiveFrom: "2026-07-10",
    businessDescription: "Chuyển thu nhập sang band điểm.",
    condition: "monthly_income > 0"
  },
  {
    code: "DELINQUENCY_PENALTY_007",
    name: "Phạt quá hạn",
    expression: "base_score - dpd_penalty",
    version: "v1.5",
    status: "ACTIVE",
    isActive: false,
    schedule: "Active",
    updatedAt: "09/06/2026",
    effectiveFrom: "2026-06-01",
    businessDescription: "Trừ điểm theo nhóm DPD.",
    condition: "dpd_band is not null"
  },
  {
    code: "LIMIT_CAP_RULE_008",
    name: "Trần hạn mức",
    expression: "min(proposed_limit, product_limit_cap)",
    version: "v2.0",
    status: "ACTIVE",
    isActive: false,
    schedule: "Active",
    updatedAt: "07/06/2026",
    effectiveFrom: "2026-06-01",
    businessDescription: "Áp trần hạn mức theo sản phẩm.",
    condition: "product_limit_cap > 0"
  },
  {
    code: "TEMPORARY_PROMO_009",
    name: "Khuyến mại tạm thời",
    expression: "proposed_limit * promo_multiplier",
    version: "v0.9",
    status: "SIMULATING",
    isActive: false,
    schedule: "Ended",
    updatedAt: "03/06/2026",
    effectiveFrom: "2026-04-01",
    businessDescription: "Tăng hạn mức theo chiến dịch tạm thời.",
    condition: "campaign_code is not null"
  },
  {
    code: "MANUAL_OVERRIDE_010",
    name: "Ghi đè thủ công",
    expression: "if override_approved then override_limit",
    version: "v1.1",
    status: "SIMULATING",
    isActive: false,
    schedule: "Draft",
    updatedAt: "01/06/2026",
    effectiveFrom: "2026-08-15",
    businessDescription: "Cơ chế ghi đè hạn mức có phê duyệt.",
    condition: "override_approved = true"
  }
];
