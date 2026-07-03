import type { Formula, Parameter } from "../types";

type ParameterSeed = Omit<Parameter, "mode" | "value"> & {
  mode?: Parameter["mode"];
  value?: Parameter["value"];
};

const SYSTEM_MAPPING_PATTERN = /^[A-Z][A-Z0-9_]*(\.[A-Z][A-Z0-9_]*)+$/;

const parameterSeeds: ParameterSeed[] = [
  {
    code: "AGE",
    name: "Tuổi khách hàng",
    group: "Demographic",
    dataType: "Number",
    value: 32,
    status: "ACTIVE",
    updatedAt: "18/06/2026",
    description: "Tuổi khách hàng tại thời điểm thẩm định.",
    ruleMapping: "CUSTOMER.AGE",
    effectiveFrom: "2026-01-01"
  },
  {
    code: "INCOME",
    name: "Thu nhập hàng tháng",
    group: "Income",
    dataType: "Number",
    value: 30000000,
    status: "ACTIVE",
    updatedAt: "17/06/2026",
    description: "Thu nhập bình quân tháng đã xác minh.",
    ruleMapping: "INCOME.MONTHLY_VERIFIED",
    effectiveFrom: "2026-01-01"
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
    code: "MARITALSTATUS",
    name: "Tình trạng hôn nhân",
    group: "Demographic",
    dataType: "String",
    value: "Đã kết hôn",
    status: "SIMULATING",
    updatedAt: "03/07/2026",
    description: "Tình trạng hôn nhân khai báo.",
    ruleMapping: "CUSTOMER.MARITAL_STATUS",
    effectiveFrom: "2026-01-01"
  },
  {
    code: "MaritalStatus_Limit",
    name: "Hạn mức cộng thêm theo tình trạng hôn nhân",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm được xác định từ tình trạng hôn nhân của khách hàng.",
    ruleMapping: "IF(@MARITALSTATUS = 'Đã kết hôn', 3000000, IF(@MARITALSTATUS = 'Độc thân', 2000000, IF(@MARITALSTATUS IN ('Ly dị', 'Ly thân', 'Góa bụa'), 1500000, 0)))",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "GENDER",
    name: "Giới tính",
    group: "Demographic",
    dataType: "String",
    value: "Nữ",
    status: "SIMULATING",
    updatedAt: "03/07/2026",
    description: "Giới tính của khách hàng.",
    ruleMapping: "CUSTOMER.GENDER",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "Gender_Limit",
    name: "Hạn mức cộng thêm theo giới tính",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm được xác định từ giới tính của khách hàng.",
    ruleMapping: "IF(@GENDER = 'Nữ', 3000000, IF(@GENDER = 'Nam', 2500000, 0))",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "Age_Limit",
    name: "Hạn mức cộng thêm theo độ tuổi",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm được xác định theo nhóm tuổi của khách hàng.",
    ruleMapping: "IF(@AGE > 65, 1000000, IF(@AGE >= 56, 2000000, IF(@AGE >= 36, 5000000, IF(@AGE >= 26, 4000000, IF(@AGE >= 22, 2000000, IF(@AGE >= 18, 1000000, 0))))))",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "Income_Limit",
    name: "Hạn mức cộng thêm theo thu nhập",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm được xác định theo thu nhập hàng tháng của khách hàng.",
    ruleMapping: "IF(@INCOME < 5000000, 1000000, IF(@INCOME < 8000000, 2000000, IF(@INCOME < 15000000, 4000000, IF(@INCOME <= 25000000, 6000000, 8000000))))",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "PROVINCE",
    name: "Tỉnh/thành phố",
    group: "Demographic",
    dataType: "String",
    value: "Hồ Chí Minh",
    status: "SIMULATING",
    updatedAt: "03/07/2026",
    description: "Tỉnh hoặc thành phố nơi khách hàng cư trú.",
    ruleMapping: "CUSTOMER.PROVINCE",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "Province_Limit",
    name: "Hạn mức cộng thêm theo tỉnh/thành phố",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm được xác định theo tỉnh hoặc thành phố cư trú.",
    ruleMapping: "IF(@PROVINCE IN ('Hồ Chí Minh', 'Hà Nội'), 5000000, IF(@PROVINCE IN ('Đà Nẵng', 'Cần Thơ', 'Hải Phòng', 'Bình Dương', 'Đồng Nai', 'Bà Rịa - Vũng Tàu', 'Quảng Ninh'), 4000000, 2500000))",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "PROFESSION",
    name: "Nghề nghiệp",
    group: "Employment",
    dataType: "String",
    value: "Kỹ sư",
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Nhóm nghề nghiệp chính của khách hàng.",
    ruleMapping: "CUSTOMER.PROFESSION",
    effectiveFrom: "2026-01-01"
  },
  {
    code: "Profession_Limit",
    name: "Hạn mức cộng thêm theo nghề nghiệp",
    group: "Derived",
    dataType: "Number",
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm được xác định theo nghề nghiệp của khách hàng.",
    ruleMapping: "IF(@PROFESSION IN ('Bác sĩ', 'Luật sư', 'Kỹ sư', 'Cảnh sát', 'Quân đội', 'Giáo viên', 'Quản lý'), 7000000, IF(@PROFESSION IN ('Nhân viên văn phòng', 'Y tế', 'Kỹ thuật viên', 'Nhân viên kinh doanh'), 5000000, IF(@PROFESSION IN ('Cửa hàng bán lẻ', 'Bán hàng trực tuyến', 'Buôn bán nhỏ lẻ', 'Buôn bán lẻ trong chợ', 'Môi giới', 'Nghệ sĩ', 'Tài xế'), 3000000, IF(@PROFESSION IN ('Công nhân', 'Nhân viên phục vụ', 'Nông dân', 'Giúp việc'), 2000000, IF(@PROFESSION IN ('Thử việc', 'Học việc', 'Sinh viên', 'Nội trợ', 'Về hưu'), 1000000, IF(@PROFESSION IN ('Thất nghiệp', 'Nông dân làm thuê'), 500000, 0))))))",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "BankStatement_Limit",
    name: "Sao kê lương",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 1000000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp sao kê lương.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "Payslip_Limit",
    name: "Phiếu lương",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 1000000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp phiếu lương.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "EmploymentCert_Limit",
    name: "Giấy xác nhận công tác",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 800000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp giấy xác nhận công tác.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "BusinessLicense_Limit",
    name: "Giấy phép kinh doanh",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 700000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp giấy phép kinh doanh.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "LaborContract_Limit",
    name: "Hợp đồng lao động",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 600000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp hợp đồng lao động.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "HealthInsurance_Limit",
    name: "Bảo hiểm y tế",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 500000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp bảo hiểm y tế.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "VehicleRegistration_Limit",
    name: "Giấy chứng nhận đăng ký xe máy",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 400000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp giấy chứng nhận đăng ký xe máy.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "ElectricityBill_Limit",
    name: "Hóa đơn điện",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 300000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp hóa đơn điện.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "WaterBill_Limit",
    name: "Hóa đơn nước",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 300000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp hóa đơn nước.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "InternetBill_Limit",
    name: "Hóa đơn internet",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 300000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp hóa đơn internet.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "DriverLicense_Limit",
    name: "Bằng lái xe",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 200000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp bằng lái xe.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
  {
    code: "StudentID_Limit",
    name: "Thẻ sinh viên",
    group: "Document",
    dataType: "Number",
    mode: "FIXED",
    value: 100000,
    status: "ACTIVE",
    updatedAt: "03/07/2026",
    description: "Hạn mức cộng thêm khi khách hàng cung cấp thẻ sinh viên.",
    ruleMapping: "",
    effectiveFrom: "2026-07-03"
  },
];

export const parameters: Parameter[] = parameterSeeds.map((parameter) => {
  const mode = parameter.mode
    ?? (SYSTEM_MAPPING_PATTERN.test(parameter.ruleMapping.trim()) ? "FIXED" : "EXPRESSION");

  return {
    ...parameter,
    mode,
    value: mode === "EXPRESSION" ? null : parameter.value ?? null,
    ruleMapping: mode === "FIXED" ? "" : parameter.ruleMapping,
    createdBy: "Maker",
    updatedBy: "Checker"
  };
});

const formulaSeeds: Formula[] = [
  {
    code: "NTB_LIMIT",
    name: "Hạn mức New To Bank",
    expression: `IF((@AGE = 32 AND @GENDER != "Nam" AND @INCOME > 0 AND @INCOME >= 5000000 AND @AGE < 66 AND @AGE <= 65 AND @PROVINCE IN ("Hồ Chí Minh", "Hà Nội") AND @PROFESSION NOT IN ("Thất nghiệp", "Nông dân làm thuê")) OR ISNULL(null), MIN(ROUND((@INCOME + @BankStatement_Limit - @StudentID_Limit * 2) / 3, 2), CEILING(@Income_Limit + @Province_Limit, 100000)), IF(DATEDIFF("2026-01-01", TODAY()) >= 0, MAX(FLOOR(@Profession_Limit + @Gender_Limit, 100000), @MaritalStatus_Limit), 0))`,
    version: "v1.0",
    status: "ACTIVE",
    isActive: true,
    schedule: "Active",
    updatedAt: "03/07/2026",
    effectiveFrom: "2026-07-03",
    businessDescription: "Công thức mock duy nhất dùng để kiểm thử đầy đủ toán tử số học, so sánh, logic, membership, điều kiện và các hàm chuẩn.",
    condition: "@AGE >= 18 AND @INCOME > 0"
  }
];

export const formulas: Formula[] = formulaSeeds.map((formula) => ({
  ...formula,
  createdBy: "Maker",
  updatedBy: "Checker"
}));
