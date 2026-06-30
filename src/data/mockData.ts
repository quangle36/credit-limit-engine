import type { Formula, Parameter } from "../types";

const parameterSeeds: Parameter[] = [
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
    code: "ageCal",
    name: "Tuổi tính toán",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "25/06/2026",
    description: "Biến tính toán dựa trên tuổi, thu nhập và dư nợ hiện tại.",
    ruleMapping: "if @age >= 18 then (@monthly_income - @total_outstanding_debt) / 12 else 0",
    effectiveFrom: "2026-06-25"
  },
  {
    code: "NTB",
    name: "Khách hàng New To Bank",
    group: "Customer Segment",
    dataType: "Boolean",
    status: "ACTIVE",
    updatedAt: "30/06/2026",
    description: "Đánh dấu khách hàng mới, chưa có quan hệ tín dụng với ngân hàng.",
    ruleMapping: "CUSTOMER.IS_NEW_TO_BANK",
    effectiveFrom: "2026-06-30"
  },
  {
    code: "LOYALTY",
    name: "Khách hàng Loyalty",
    group: "Customer Segment",
    dataType: "Boolean",
    status: "ACTIVE",
    updatedAt: "30/06/2026",
    description: "Đánh dấu khách hàng hiện hữu thuộc chương trình Loyalty.",
    ruleMapping: "CUSTOMER.IS_LOYALTY",
    effectiveFrom: "2026-06-30"
  },
  {
    code: "limit_ntb",
    name: "Hạn mức cho khách hàng NTB",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "30/06/2026",
    description: "Hạn mức New To Bank dựa trên thu nhập, dư nợ và trần chính sách.",
    ruleMapping: "min(max(@monthly_income * 6 - @total_outstanding_debt, 10000000), @max_fa)",
    effectiveFrom: "2026-06-30"
  },
  {
    code: "limit_loyalty",
    name: "Hạn mức cho khách hàng Loyalty",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "30/06/2026",
    description: "Hạn mức Loyalty có xét hạn mức thẻ hiện hữu, thu nhập, dư nợ và trần chính sách.",
    ruleMapping: "min(max(@card_limit * 1.2 + @monthly_income * 3 - @total_outstanding_debt, 10000000), @max_fa)",
    effectiveFrom: "2026-06-30"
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
    status: "SIMULATING",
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
  },
  {
    code: "tenure_months",
    name: "Kỳ hạn khoản vay",
    group: "Loan Profile",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "29/06/2026",
    description: "Tổng kỳ hạn khoản vay dự kiến, tính theo tháng.",
    ruleMapping: "LOAN.REQUESTED_TENURE_MONTHS",
    effectiveFrom: "2026-06-29"
  },
  {
    code: "verified_asset_value",
    name: "Giá trị tài sản xác minh",
    group: "Collateral",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "29/06/2026",
    description: "Tổng giá trị tài sản đã được xác minh của khách hàng.",
    ruleMapping: "ASSET.TOTAL_VERIFIED_VALUE",
    effectiveFrom: "2026-06-29"
  },
  {
    code: "behavior_score",
    name: "Điểm hành vi",
    group: "Risk",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "29/06/2026",
    description: "Điểm hành vi dẫn xuất từ điểm CIC và số ghi chú tiêu cực.",
    ruleMapping: "max(@cic_score - @no_of_col_negative_remark * 75, 0)",
    effectiveFrom: "2026-06-29"
  },
  {
    code: "affordability_capacity",
    name: "Khả năng trả nợ năm",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "29/06/2026",
    description: "Khả năng trả nợ năm sau khi trừ nghĩa vụ trả góp hiện hữu.",
    ruleMapping: "if @monthly_income > 0 then if @existing_emi >= 0 then max((@monthly_income - @existing_emi) * 12, 0) else 0 else 0",
    effectiveFrom: "2026-06-29"
  },
  {
    code: "risk_adjusted_capacity",
    name: "Khả năng trả nợ theo rủi ro",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "29/06/2026",
    description: "Khả năng trả nợ được điều chỉnh theo điểm CIC và lịch sử tiêu cực.",
    ruleMapping: "if @cic_score >= 700 and @no_of_col_negative_remark = 0 then @affordability_capacity * 1.15 else if @cic_score >= 550 and @no_of_col_negative_remark <= 2 then @affordability_capacity * 0.75 else @affordability_capacity * 0.25",
    effectiveFrom: "2026-06-29"
  },
  {
    code: "collateral_supported_limit",
    name: "Hạn mức theo tài sản bảo đảm",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "29/06/2026",
    description: "Hạn mức được hỗ trợ theo giá trị tài sản, kỳ hạn và trần chính sách.",
    ruleMapping: "if @verified_asset_value > 0 then if @tenure_months <= 36 then min(@verified_asset_value * 0.7, @max_fa) else min(@verified_asset_value * 0.5, @max_fa) else @max_fa * 0.2",
    effectiveFrom: "2026-06-29"
  },
  {
    code: "test_score",
    name: "Điểm kiểm thử biểu thức",
    group: "Expression Test",
    dataType: "Number",
    status: "SIMULATING",
    updatedAt: "30/06/2026",
    description: "Điểm số dùng để kiểm thử toán tử so sánh, logic và membership.",
    ruleMapping: "if @test_score >= 650 and @test_score <= 900 then @test_score else 0",
    effectiveFrom: "2026-06-30"
  },
  {
    code: "test_segment",
    name: "Phân khúc kiểm thử",
    group: "Expression Test",
    dataType: "String",
    status: "SIMULATING",
    updatedAt: "30/06/2026",
    description: "Phân khúc dùng để kiểm thử chuỗi, in/not in và nhánh điều kiện.",
    ruleMapping: "if @test_segment in ('VIP', 'PRIORITY') then 'ELIGIBLE' else 'STANDARD'",
    effectiveFrom: "2026-06-30"
  },
  {
    code: "test_status",
    name: "Trạng thái kiểm thử",
    group: "Expression Test",
    dataType: "String",
    status: "SIMULATING",
    updatedAt: "30/06/2026",
    description: "Trạng thái dùng để kiểm thử toán tử not in.",
    ruleMapping: "if @test_status not in ('BLOCKED', 'REJECTED') then 'PASS' else BLOCK",
    effectiveFrom: "2026-06-30"
  },
  {
    code: "test_optional_value",
    name: "Giá trị tùy chọn kiểm thử",
    group: "Expression Test",
    dataType: "String",
    status: "SIMULATING",
    updatedAt: "30/06/2026",
    description: "Giá trị dùng để kiểm thử is null và is not null.",
    ruleMapping: "if @test_optional_value is not null then @test_optional_value else 'EMPTY'",
    effectiveFrom: "2026-06-30"
  },
  {
    code: "test_multiplier",
    name: "Hệ số kiểm thử",
    group: "Expression Test",
    dataType: "Number",
    status: "SIMULATING",
    updatedAt: "30/06/2026",
    description: "Hệ số dùng trong nhóm toán tử số học.",
    ruleMapping: "clamp(@test_multiplier, 0, 1)",
    effectiveFrom: "2026-06-30"
  },
  {
    code: "test_floor_limit",
    name: "Sàn hạn mức kiểm thử",
    group: "Expression Test",
    dataType: "Number",
    status: "SIMULATING",
    updatedAt: "30/06/2026",
    description: "Giá trị sàn dùng để kiểm thử min/max/clamp.",
    ruleMapping: "max(@test_floor_limit, 0)",
    effectiveFrom: "2026-06-30"
  },
  {
    code: "test_cap_limit",
    name: "Trần hạn mức kiểm thử",
    group: "Expression Test",
    dataType: "Number",
    status: "SIMULATING",
    updatedAt: "30/06/2026",
    description: "Giá trị trần dùng để kiểm thử hàm clamp.",
    ruleMapping: "max(@test_cap_limit, @test_floor_limit)",
    effectiveFrom: "2026-06-30"
  },
  {
    code: "test_fallback_limit",
    name: "Hạn mức dự phòng kiểm thử",
    group: "Expression Test",
    dataType: "Number",
    status: "SIMULATING",
    updatedAt: "30/06/2026",
    description: "Giá trị dự phòng dùng để kiểm thử coalesce và lazy branch.",
    ruleMapping: "coalesce(@test_fallback_limit, 0)",
    effectiveFrom: "2026-06-30"
  }
];

const AUDIT_USERS = ["admin.risk", "admin.cle"];

export const parameters: Parameter[] = parameterSeeds.map((parameter, index) => ({
  ...parameter,
  createdBy: AUDIT_USERS[index % AUDIT_USERS.length],
  updatedBy: index % 2 === 0 ? "admin.cle" : AUDIT_USERS[(index + 1) % AUDIT_USERS.length]
}));

const formulaSeeds: Formula[] = [
  {
    code: "LIMIT_CUSTOMER_SEGMENT_015",
    name: "Hạn mức theo phân khúc NTB / Loyalty",
    expression: "if @NTB then @limit_ntb else if @LOYALTY then @limit_loyalty else 10000000",
    version: "v1.0",
    status: "SIMULATING",
    isActive: false,
    schedule: "Draft",
    updatedAt: "30/06/2026",
    effectiveFrom: "2026-06-30",
    businessDescription: "Ưu tiên công thức hạn mức New To Bank, tiếp theo là Loyalty; các trường hợp còn lại áp dụng hạn mức 10 triệu đồng.",
    condition: "@NTB = true or @LOYALTY = true"
  },
  {
    code: "LIMIT_STD_001",
    name: "Hạn mức tiêu chuẩn",
    expression: "base_score + cic_score_band + income_band",
    version: "v2.3",
    status: "ACTIVE",
    isActive: false,
    schedule: "01/07/2026",
    updatedAt: "18/06/2026",
    effectiveFrom: "2026-07-01",
    businessDescription: "Công thức hạn mức chuẩn cho khách hàng cá nhân.",
    condition: "product_type in ('PL', 'CL') and customer_type = 'IND'"
  },
  {
    code: "LIMIT_AGECAL_011",
    name: "Hạn mức theo ageCal",
    expression: "ageCal + limit_base * risk_multiplier",
    version: "v1.0",
    status: "ACTIVE",
    isActive: true,
    schedule: "Active",
    updatedAt: "25/06/2026",
    effectiveFrom: "2026-06-25",
    businessDescription: "Công thức hạn mức dựa trên biến tính toán ageCal.",
    condition: "age >= 18"
  },
  {
    code: "LIMIT_COMPLEX_STRESS_012",
    name: "Hạn mức tổng hợp nâng cao",
    expression: "min(max((monthly_income * 12 + verified_asset_value * 0.35 - total_outstanding_debt - existing_emi * tenure_months) * risk_multiplier + behavior_score * 100000 - no_of_col_negative_remark * 2500000, card_limit * 0.25), max_fa) + (cic_score % 100) * 10000",
    version: "v1.0",
    status: "SIMULATING",
    isActive: false,
    schedule: "Draft",
    updatedAt: "29/06/2026",
    effectiveFrom: "2026-07-01",
    businessDescription: "Công thức stress-test kết hợp thu nhập, tài sản, dư nợ, kỳ hạn và chỉ số rủi ro để kiểm tra layout Simulator.",
    condition: "age >= 21 and cic_score >= 500 and no_of_col_negative_remark <= 2"
  },
  {
    code: "LIMIT_CONDITIONAL_MATRIX_013",
    name: "Hạn mức ma trận điều kiện",
    expression: "if @age >= 21 and @monthly_income > 0 then if @risk_adjusted_capacity >= @affordability_capacity then min(@risk_adjusted_capacity + @collateral_supported_limit * 0.2, @max_fa) else max(@affordability_capacity + @collateral_supported_limit - @total_outstanding_debt, 0) else 0",
    version: "v1.0",
    status: "SIMULATING",
    isActive: false,
    schedule: "Draft",
    updatedAt: "29/06/2026",
    effectiveFrom: "2026-07-01",
    businessDescription: "Công thức điều kiện lồng nhau kết hợp khả năng trả nợ, rủi ro và tài sản bảo đảm.",
    condition: "@age >= 21 and @monthly_income > 0 and @cic_score >= 500"
  },
  {
    code: "EXPRESSION_COVERAGE_014",
    name: "Kiểm thử toàn bộ nhóm biểu thức",
    expression: "if (@age > 18 and @age >= 21 and @age < 70 and @age <= 65 and @test_score = 750 and @test_score == 750 and @test_score != 500 and @test_score <> 400 and @test_segment in ('VIP', 'PRIORITY') and @test_status not in ('BLOCKED', 'REJECTED') and @test_optional_value is not null and true && !false) then clamp(max(((@monthly_income * 12 - @total_outstanding_debt) / 2) * @test_multiplier + 2 ^ 3 + 10 % 4 + abs(-10) + round(1.4) + ceil(1.2) + floor(1.8) + min(5, 6), @test_floor_limit), 0, @test_cap_limit) else if @test_segment = 'VIP' or not (@test_score < 500) then coalesce(@test_fallback_limit, null) else BLOCK",
    version: "v1.0",
    status: "SIMULATING",
    isActive: false,
    schedule: "Expression QA",
    updatedAt: "30/06/2026",
    effectiveFrom: "2026-06-30",
    businessDescription: "Công thức mock phủ so sánh, logic, điều kiện, membership/null, số học, kiểu dữ liệu, lazy branch và hàm built-in.",
    condition: "@test_status not in ('BLOCKED', 'REJECTED') and @test_optional_value is not null"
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

export const formulas: Formula[] = formulaSeeds.map((formula, index) => ({
  ...formula,
  createdBy: AUDIT_USERS[(index + 1) % AUDIT_USERS.length],
  updatedBy: index % 2 === 0 ? "admin.cle" : AUDIT_USERS[index % AUDIT_USERS.length]
}));
