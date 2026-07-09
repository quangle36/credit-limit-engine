import assert from "node:assert/strict";
import test from "node:test";
import { getExpressionIdentifiers } from "./expression-language";

test("getExpressionIdentifiers keeps every parameter in a long arithmetic expression", () => {
  const expression = "@bankstatement_limit + @payslip_limit + @employmentcert_limit + @businesslicense_limit + @laborcontract_limit + @healthinsurance_limit + @vehicleregistration_limit + @electricitybill_limit + @waterbill_limit + @internetbill_limit + @driverlicense_limit + @studentid_limit";

  assert.deepEqual(getExpressionIdentifiers(expression), [
    "bankstatement_limit",
    "payslip_limit",
    "employmentcert_limit",
    "businesslicense_limit",
    "laborcontract_limit",
    "healthinsurance_limit",
    "vehicleregistration_limit",
    "electricitybill_limit",
    "waterbill_limit",
    "internetbill_limit",
    "driverlicense_limit",
    "studentid_limit"
  ]);
});
