import type { Parameter } from "@/types";

export type ExpressionIssue = {
  message: string;
  severity: "error" | "warning";
  start: number;
  end: number;
};

type TokenKind = "number" | "string" | "identifier" | "keyword" | "operator" | "punctuation" | "eof";

type Token = {
  kind: TokenKind;
  value: string;
  start: number;
  end: number;
};

const KEYWORDS = new Set(["if", "then", "else", "and", "or", "not", "in", "is", "null", "true", "false"]);
const CONSTANTS = new Set(["BLOCK"]);

export const EXPRESSION_FUNCTIONS = [
  { name: "if", label: "IF", signature: "IF(condition, valueIfTrue, valueIfFalse)", snippet: "IF(${1:condition}, ${2:valueIfTrue}, ${3:valueIfFalse})", description: "Trả về giá trị theo điều kiện", minArgs: 3, maxArgs: 3 },
  { name: "round", label: "ROUND", signature: "ROUND(value, decimals)", snippet: "ROUND(${1:value}, ${2:decimals})", description: "Làm tròn theo số chữ số thập phân", minArgs: 1, maxArgs: 2 },
  { name: "ceiling", label: "CEILING", signature: "CEILING(value, multiple)", snippet: "CEILING(${1:value}, ${2:multiple})", description: "Làm tròn lên đến bội số gần nhất", minArgs: 1, maxArgs: 2 },
  { name: "floor", label: "FLOOR", signature: "FLOOR(value, multiple)", snippet: "FLOOR(${1:value}, ${2:multiple})", description: "Làm tròn xuống đến bội số gần nhất", minArgs: 1, maxArgs: 2 },
  { name: "min", label: "MIN", signature: "MIN(value, ...values)", snippet: "MIN(${1:value1}, ${2:value2})", description: "Giá trị nhỏ nhất", minArgs: 1, maxArgs: null },
  { name: "max", label: "MAX", signature: "MAX(value, ...values)", snippet: "MAX(${1:value1}, ${2:value2})", description: "Giá trị lớn nhất", minArgs: 1, maxArgs: null },
  { name: "today", label: "TODAY", signature: "TODAY()", snippet: "TODAY()", description: "Ngày hiện tại theo định dạng YYYY-MM-DD", minArgs: 0, maxArgs: 0 },
  { name: "datediff", label: "DATEDIFF", signature: "DATEDIFF(startDate, endDate)", snippet: "DATEDIFF(${1:startDate}, ${2:endDate})", description: "Số ngày từ startDate đến endDate", minArgs: 2, maxArgs: 2 },
  { name: "isnull", label: "ISNULL", signature: "ISNULL(value)", snippet: "ISNULL(${1:value})", description: "Kiểm tra giá trị null", minArgs: 1, maxArgs: 1 },
  { name: "abs", label: "ABS", signature: "ABS(number)", snippet: "ABS(${1:number})", description: "Giá trị tuyệt đối", minArgs: 1, maxArgs: 1 },
  { name: "ceil", label: "CEIL", signature: "CEIL(number)", snippet: "CEIL(${1:number})", description: "Alias làm tròn lên tương thích công thức cũ", minArgs: 1, maxArgs: 1 },
  { name: "coalesce", label: "COALESCE", signature: "COALESCE(value, fallback)", snippet: "COALESCE(${1:value}, ${2:fallback})", description: "Giá trị đầu tiên khác null", minArgs: 1, maxArgs: null },
  { name: "clamp", label: "CLAMP", signature: "CLAMP(number, min, max)", snippet: "CLAMP(${1:number}, ${2:min}, ${3:max})", description: "Giới hạn giá trị trong một khoảng", minArgs: 3, maxArgs: 3 },
  { name: "map", label: "MAP", signature: "MAP(value, mappingTable)", snippet: "MAP(${1:value}, ${2:mappingTable})", description: "Ánh xạ giá trị theo bảng", minArgs: 2, maxArgs: 2 }
] as const;

export const OPERATOR_GROUPS = [
  { label: "Nhóm", tokens: ["(", ")", ","] },
  { label: "Số học", tokens: ["+", "-", "*", "/"] },
  { label: "So sánh", tokens: ["=", "!=", "<>", ">", ">=", "<", "<="] },
  { label: "Logic", tokens: ["IN (…)" , "NOT IN (…)" , "AND", "OR"] },
  { label: "Điều kiện", tokens: ["IF(condition, valueIfTrue, valueIfFalse)"] }
] as const;

function getFunctionDefinition(name: string) {
  return EXPRESSION_FUNCTIONS.find((item) => item.name === name.toLowerCase());
}

function getFunctionArityMessage(name: string, argumentCount: number) {
  const definition = getFunctionDefinition(name);
  if (!definition) return null;
  if (argumentCount < definition.minArgs) {
    return `Hàm ${definition.label}() cần ít nhất ${definition.minArgs} tham số.`;
  }
  if (definition.maxArgs !== null && argumentCount > definition.maxArgs) {
    return `Hàm ${definition.label}() chỉ nhận tối đa ${definition.maxArgs} tham số.`;
  }
  return null;
}

function tokenize(source: string): { tokens: Token[]; issues: ExpressionIssue[] } {
  const tokens: Token[] = [];
  const issues: ExpressionIssue[] = [];
  let index = 0;

  while (index < source.length) {
    const char = source[index];

    if (/\s/.test(char)) {
      index += 1;
      continue;
    }

    if (char === "'" || char === '"') {
      const quote = char;
      const start = index++;
      let closed = false;
      while (index < source.length) {
        if (source[index] === "\\") {
          index += 2;
          continue;
        }
        if (source[index] === quote) {
          index += 1;
          closed = true;
          break;
        }
        index += 1;
      }
      if (!closed) {
        issues.push({ message: "Chuỗi chưa có dấu nháy đóng.", severity: "error", start, end: source.length });
      }
      tokens.push({ kind: "string", value: source.slice(start, index), start, end: index });
      continue;
    }

    if (/\d/.test(char) || (char === "." && /\d/.test(source[index + 1] ?? ""))) {
      const start = index;
      let dots = 0;
      while (index < source.length && /[\d.]/.test(source[index])) {
        if (source[index] === ".") dots += 1;
        index += 1;
      }
      if (dots > 1) {
        issues.push({ message: "Số không hợp lệ.", severity: "error", start, end: index });
      }
      tokens.push({ kind: "number", value: source.slice(start, index), start, end: index });
      continue;
    }

    if (char === "@" || /[A-Za-z_]/.test(char)) {
      const start = index;
      if (char === "@") index += 1;
      if (!/[A-Za-z_]/.test(source[index] ?? "")) {
        issues.push({ message: "Cần mã parameter sau @.", severity: "error", start, end: index });
        tokens.push({ kind: "identifier", value: "@", start, end: index });
        continue;
      }
      index += 1;
      while (index < source.length && /[A-Za-z0-9_.]/.test(source[index])) index += 1;
      const value = source.slice(start, index);
      const normalized = value.replace(/^@/, "").toLowerCase();
      const kind = KEYWORDS.has(normalized) && !value.startsWith("@")
        ? "keyword"
        : "identifier";
      tokens.push({ kind, value, start, end: index });
      continue;
    }

    const twoCharacterOperator = source.slice(index, index + 2);
    if ([">=", "<=", "!=", "==", "<>", "&&", "||"].includes(twoCharacterOperator)) {
      tokens.push({ kind: "operator", value: twoCharacterOperator, start: index, end: index + 2 });
      index += 2;
      continue;
    }

    if ("+-*/%^=><!".includes(char)) {
      tokens.push({ kind: "operator", value: char, start: index, end: index + 1 });
      index += 1;
      continue;
    }

    if ("(),".includes(char)) {
      tokens.push({ kind: "punctuation", value: char, start: index, end: index + 1 });
      index += 1;
      continue;
    }

    issues.push({ message: `Ký tự “${char}” không được hỗ trợ.`, severity: "error", start: index, end: index + 1 });
    index += 1;
  }

  tokens.push({ kind: "eof", value: "", start: source.length, end: source.length });
  return { tokens, issues };
}

function isLegacyConditionalStart(tokens: Token[], index: number) {
  if (tokens[index]?.value.toLowerCase() !== "if") return false;
  if (tokens[index + 1]?.value !== "(") return true;

  let depth = 0;
  for (let tokenIndex = index + 1; tokenIndex < tokens.length; tokenIndex += 1) {
    if (tokens[tokenIndex].value === "(") depth += 1;
    if (tokens[tokenIndex].value === ")") {
      depth -= 1;
      if (depth === 0) {
        return tokens[tokenIndex + 1]?.value.toLowerCase() === "then";
      }
    }
  }
  return false;
}

class Parser {
  private index = 0;
  readonly issues: ExpressionIssue[] = [];

  constructor(
    private readonly tokens: Token[],
    private readonly knownParameters: Set<string>
  ) {}

  parse() {
    if (this.current().kind === "eof") return;
    this.parseConditional();
    if (this.current().kind !== "eof") {
      this.error(this.current(), `Không thể xử lý “${this.current().value}” tại vị trí này.`);
    }
  }

  private current() {
    return this.tokens[this.index];
  }

  private previous() {
    return this.tokens[Math.max(0, this.index - 1)];
  }

  private advance() {
    return this.tokens[this.index++];
  }

  private matches(...values: string[]) {
    const value = this.current().value.toLowerCase();
    if (!values.includes(value)) return false;
    this.advance();
    return true;
  }

  private expect(value: string, message: string) {
    if (this.matches(value)) return;
    this.error(this.current(), message);
  }

  private error(token: Token, message: string) {
    this.issues.push({ message, severity: "error", start: token.start, end: Math.max(token.end, token.start + 1) });
  }

  private parseConditional() {
    if (isLegacyConditionalStart(this.tokens, this.index) && this.matches("if")) {
      this.parseOr();
      this.expect("then", "Thiếu từ khóa then sau điều kiện if.");
      this.parseConditional();
      if (this.matches("else")) this.parseConditional();
      return;
    }
    this.parseOr();
  }

  private parseOr() {
    this.parseAnd();
    while (this.matches("or", "||")) this.parseAnd();
  }

  private parseAnd() {
    this.parseNot();
    while (this.matches("and", "&&")) this.parseNot();
  }

  private parseNot() {
    if (this.matches("not", "!")) this.parseNot();
    else this.parseComparison();
  }

  private parseComparison() {
    this.parseAdditive();
    while (true) {
      if (this.matches("=", "==", "!=", "<>", ">", ">=", "<", "<=")) {
        this.parseAdditive();
        continue;
      }
      if (this.matches("in")) {
        this.parseList();
        continue;
      }
      if (this.current().value.toLowerCase() === "not" && this.tokens[this.index + 1]?.value.toLowerCase() === "in") {
        this.advance();
        this.advance();
        this.parseList();
        continue;
      }
      if (this.matches("is")) {
        this.matches("not");
        this.expect("null", "Sau is/is not phải là null.");
        continue;
      }
      break;
    }
  }

  private parseList() {
    this.expect("(", "Toán tử in/not in cần danh sách trong ngoặc.");
    if (!this.matches(")")) {
      this.parseConditional();
      while (this.matches(",")) this.parseConditional();
      this.expect(")", "Thiếu dấu ) đóng danh sách.");
    }
  }

  private parseAdditive() {
    this.parseMultiplicative();
    while (this.matches("+", "-")) this.parseMultiplicative();
  }

  private parseMultiplicative() {
    this.parsePower();
    while (this.matches("*", "/", "%")) this.parsePower();
  }

  private parsePower() {
    this.parseUnary();
    while (this.matches("^")) this.parseUnary();
  }

  private parseUnary() {
    if (this.matches("+", "-")) this.parseUnary();
    else this.parsePrimary();
  }

  private parsePrimary() {
    const token = this.current();
    if (["number", "string"].includes(token.kind)) {
      this.advance();
      return;
    }
    if (token.kind === "keyword" && ["true", "false", "null"].includes(token.value.toLowerCase())) {
      this.advance();
      return;
    }
    if (token.kind === "identifier" || (token.kind === "keyword" && token.value.toLowerCase() === "if")) {
      this.advance();
      const code = token.value.replace(/^@/, "");
      if (this.matches("(")) {
        const functionDefinition = getFunctionDefinition(code);
        if (!functionDefinition) {
          this.issues.push({ message: `Hàm ${code}() chưa được hỗ trợ.`, severity: "warning", start: token.start, end: token.end });
        }
        let argumentCount = 0;
        if (!this.matches(")")) {
          this.parseConditional();
          argumentCount += 1;
          while (this.matches(",")) {
            this.parseConditional();
            argumentCount += 1;
          }
          this.expect(")", `Thiếu dấu ) đóng hàm ${code}().`);
        }
        const arityMessage = getFunctionArityMessage(code, argumentCount);
        if (arityMessage) {
          this.issues.push({ message: arityMessage, severity: "error", start: token.start, end: token.end });
        }
      } else if (!this.knownParameters.has(code.toLowerCase()) && !CONSTANTS.has(code)) {
        this.issues.push({ message: `Không tìm thấy parameter “${code}” trong danh mục hiện tại.`, severity: "warning", start: token.start, end: token.end });
      }
      return;
    }
    if (this.matches("(")) {
      this.parseConditional();
      this.expect(")", "Thiếu dấu ) đóng biểu thức.");
      return;
    }
    this.error(token, token.kind === "eof" ? "Biểu thức chưa hoàn chỉnh." : `Cần một giá trị trước “${token.value}”.`);
    if (token.kind !== "eof") this.advance();
  }
}

export function validateExpression(source: string, parameters: Parameter[]): ExpressionIssue[] {
  if (!source.trim()) return [];
  const { tokens, issues } = tokenize(source);
  const parser = new Parser(tokens, new Set(parameters.map((parameter) => parameter.code.toLowerCase())));
  parser.parse();
  return [...issues, ...parser.issues].sort((left, right) => left.start - right.start);
}

export function getExpressionIdentifiers(source: string) {
  const { tokens } = tokenize(source);
  const functionNames = new Set<string>(EXPRESSION_FUNCTIONS.map((item) => item.name));
  return Array.from(
    new Set(
      tokens
        .map((token, index) => ({ token, nextToken: tokens[index + 1] }))
        .filter(({ token, nextToken }) => token.kind === "identifier" && nextToken?.value !== "(")
        .map(({ token }) => token.value.replace(/^@/, ""))
        .filter((value) => !CONSTANTS.has(value) && !functionNames.has(value.toLowerCase()))
    )
  );
}

export type ExpressionValue = number | string | boolean | null | ExpressionValue[];

const EVALUATION_CONSTANTS: Record<string, ExpressionValue> = {
  BLOCK: "BLOCK"
};

function asNumber(value: ExpressionValue, context: string) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`${context} chỉ hỗ trợ giá trị số.`);
  }
  return value;
}

function asBoolean(value: ExpressionValue) {
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string") return value.length > 0;
  if (Array.isArray(value)) return value.length > 0;
  return false;
}

function valuesEqual(left: ExpressionValue, right: ExpressionValue) {
  if (typeof left === "number" && typeof right === "number") return left === right;
  return left === right;
}

function parseStringLiteral(value: string) {
  const quote = value[0];
  return value
    .slice(1, -1)
    .replace(/\\([\\'"nrt])/g, (_, escaped: string) => {
      if (escaped === "n") return "\n";
      if (escaped === "r") return "\r";
      if (escaped === "t") return "\t";
      return escaped === quote || escaped === "\\" ? escaped : `\\${escaped}`;
    });
}

function asDate(value: ExpressionValue, context: string) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${context} cần ngày theo định dạng YYYY-MM-DD.`);
  }
  const [year, month, day] = value.split("-").map(Number);
  const date = Date.UTC(year, month - 1, day);
  const parsedDate = new Date(date);
  if (
    parsedDate.getUTCFullYear() !== year
    || parsedDate.getUTCMonth() !== month - 1
    || parsedDate.getUTCDate() !== day
  ) {
    throw new Error(`${context} nhận ngày không hợp lệ: ${value}.`);
  }
  return date;
}

function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

class EvaluationParser {
  private index = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly values: Record<string, ExpressionValue>
  ) {}

  evaluate() {
    const result = this.parseConditional(true);
    if (this.current().kind !== "eof") {
      throw new Error(`Không thể xử lý “${this.current().value}” tại vị trí này.`);
    }
    return result;
  }

  private current() {
    return this.tokens[this.index];
  }

  private advance() {
    return this.tokens[this.index++];
  }

  private matches(...values: string[]) {
    if (!values.includes(this.current().value.toLowerCase())) return false;
    this.advance();
    return true;
  }

  private expect(value: string, message: string) {
    if (!this.matches(value)) throw new Error(message);
  }

  private parseConditional(evaluateBranch: boolean): ExpressionValue {
    if (!isLegacyConditionalStart(this.tokens, this.index) || !this.matches("if")) {
      return this.parseOr(evaluateBranch);
    }

    const condition = this.parseOr(evaluateBranch);
    this.expect("then", "Thiếu từ khóa then sau điều kiện if.");
    const conditionMatches = evaluateBranch && asBoolean(condition);
    const thenValue = this.parseConditional(conditionMatches);
    const hasElse = this.matches("else");
    const elseValue = hasElse
      ? this.parseConditional(evaluateBranch && !conditionMatches)
      : null;

    if (!evaluateBranch) return null;
    return conditionMatches ? thenValue : elseValue;
  }

  private parseOr(evaluateBranch: boolean): ExpressionValue {
    let value = this.parseAnd(evaluateBranch);
    while (this.matches("or", "||")) {
      const right = this.parseAnd(evaluateBranch);
      if (evaluateBranch) value = asBoolean(value) || asBoolean(right);
    }
    return evaluateBranch ? value : null;
  }

  private parseAnd(evaluateBranch: boolean): ExpressionValue {
    let value = this.parseNot(evaluateBranch);
    while (this.matches("and", "&&")) {
      const right = this.parseNot(evaluateBranch);
      if (evaluateBranch) value = asBoolean(value) && asBoolean(right);
    }
    return evaluateBranch ? value : null;
  }

  private parseNot(evaluateBranch: boolean): ExpressionValue {
    if (this.matches("not", "!")) {
      const value = this.parseNot(evaluateBranch);
      return evaluateBranch ? !asBoolean(value) : null;
    }
    return this.parseComparison(evaluateBranch);
  }

  private parseComparison(evaluateBranch: boolean): ExpressionValue {
    let value = this.parseAdditive(evaluateBranch);

    while (true) {
      const operator = this.current().value.toLowerCase();
      if (["=", "==", "!=", "<>", ">", ">=", "<", "<="].includes(operator)) {
        this.advance();
        const right = this.parseAdditive(evaluateBranch);
        if (!evaluateBranch) {
          value = null;
          continue;
        }
        if (operator === "=" || operator === "==") value = valuesEqual(value, right);
        else if (operator === "!=" || operator === "<>") value = !valuesEqual(value, right);
        else {
          if ((typeof value !== "number" || typeof right !== "number") &&
              (typeof value !== "string" || typeof right !== "string")) {
            throw new Error(`Toán tử ${operator} cần hai giá trị cùng kiểu số hoặc chuỗi.`);
          }
          if (operator === ">") value = value > right;
          if (operator === ">=") value = value >= right;
          if (operator === "<") value = value < right;
          if (operator === "<=") value = value <= right;
        }
        continue;
      }

      let negateMembership = false;
      if (operator === "not" && this.tokens[this.index + 1]?.value.toLowerCase() === "in") {
        this.advance();
        this.advance();
        negateMembership = true;
      } else if (this.matches("in")) {
        negateMembership = false;
      } else if (this.matches("is")) {
        const negateNull = this.matches("not");
        this.expect("null", "Sau is/is not phải là null.");
        value = evaluateBranch ? (negateNull ? value !== null : value === null) : null;
        continue;
      } else {
        break;
      }

      const list = this.parseList(evaluateBranch);
      if (evaluateBranch) {
        const includes = list.some((item) => valuesEqual(value, item));
        value = negateMembership ? !includes : includes;
      } else {
        value = null;
      }
    }

    return evaluateBranch ? value : null;
  }

  private parseList(evaluateBranch: boolean) {
    this.expect("(", "Toán tử in/not in cần danh sách trong ngoặc.");
    const values: ExpressionValue[] = [];
    if (!this.matches(")")) {
      values.push(this.parseConditional(evaluateBranch));
      while (this.matches(",")) values.push(this.parseConditional(evaluateBranch));
      this.expect(")", "Thiếu dấu ) đóng danh sách.");
    }
    return values;
  }

  private parseAdditive(evaluateBranch: boolean): ExpressionValue {
    let value = this.parseMultiplicative(evaluateBranch);
    while (["+", "-"].includes(this.current().value)) {
      const operator = this.advance().value;
      const right = this.parseMultiplicative(evaluateBranch);
      if (!evaluateBranch) continue;
      value = operator === "+"
        ? asNumber(value, "Phép cộng") + asNumber(right, "Phép cộng")
        : asNumber(value, "Phép trừ") - asNumber(right, "Phép trừ");
    }
    return evaluateBranch ? value : null;
  }

  private parseMultiplicative(evaluateBranch: boolean): ExpressionValue {
    let value = this.parsePower(evaluateBranch);
    while (["*", "/", "%"].includes(this.current().value)) {
      const operator = this.advance().value;
      const right = this.parsePower(evaluateBranch);
      if (!evaluateBranch) continue;
      const leftNumber = asNumber(value, `Toán tử ${operator}`);
      const rightNumber = asNumber(right, `Toán tử ${operator}`);
      if ((operator === "/" || operator === "%") && rightNumber === 0) {
        throw new Error("Không thể chia cho 0.");
      }
      if (operator === "*") value = leftNumber * rightNumber;
      if (operator === "/") value = leftNumber / rightNumber;
      if (operator === "%") value = leftNumber % rightNumber;
    }
    return evaluateBranch ? value : null;
  }

  private parsePower(evaluateBranch: boolean): ExpressionValue {
    let value = this.parseUnary(evaluateBranch);
    while (this.matches("^")) {
      const right = this.parseUnary(evaluateBranch);
      if (evaluateBranch) value = asNumber(value, "Lũy thừa") ** asNumber(right, "Lũy thừa");
    }
    return evaluateBranch ? value : null;
  }

  private parseUnary(evaluateBranch: boolean): ExpressionValue {
    if (this.matches("+")) {
      const value = this.parseUnary(evaluateBranch);
      return evaluateBranch ? asNumber(value, "Dấu cộng") : null;
    }
    if (this.matches("-")) {
      const value = this.parseUnary(evaluateBranch);
      return evaluateBranch ? -asNumber(value, "Dấu trừ") : null;
    }
    return this.parsePrimary(evaluateBranch);
  }

  private parsePrimary(evaluateBranch: boolean): ExpressionValue {
    const token = this.advance();
    if (token.kind === "number") return evaluateBranch ? Number(token.value) : null;
    if (token.kind === "string") return evaluateBranch ? parseStringLiteral(token.value) : null;
    if (token.kind === "keyword") {
      if (token.value.toLowerCase() === "true") return evaluateBranch ? true : null;
      if (token.value.toLowerCase() === "false") return evaluateBranch ? false : null;
      if (token.value.toLowerCase() === "null") return null;
    }
    if (token.kind === "identifier" || (token.kind === "keyword" && token.value.toLowerCase() === "if")) {
      const code = token.value.replace(/^@/, "");
      if (this.matches("(")) {
        if (code.toLowerCase() === "if") {
          return this.evaluateIfFunction(evaluateBranch);
        }
        const args: ExpressionValue[] = [];
        if (!this.matches(")")) {
          args.push(this.parseConditional(evaluateBranch));
          while (this.matches(",")) args.push(this.parseConditional(evaluateBranch));
          this.expect(")", `Thiếu dấu ) đóng hàm ${code}().`);
        }
        return evaluateBranch ? this.evaluateFunction(code, args) : null;
      }
      if (!evaluateBranch) return null;
      if (code in this.values) return this.values[code];
      if (code in EVALUATION_CONSTANTS) return EVALUATION_CONSTANTS[code];
      throw new Error(`Thiếu giá trị cho parameter ${code}.`);
    }
    if (token.value === "(") {
      const value = this.parseConditional(evaluateBranch);
      this.expect(")", "Thiếu dấu ) đóng biểu thức.");
      return value;
    }
    throw new Error(token.kind === "eof" ? "Công thức chưa hoàn chỉnh." : `Công thức không hợp lệ tại “${token.value}”.`);
  }

  private evaluateIfFunction(evaluateBranch: boolean): ExpressionValue {
    if (this.matches(")")) {
      throw new Error("Hàm IF() cần đúng 3 tham số.");
    }
    const condition = this.parseConditional(evaluateBranch);
    this.expect(",", "Hàm IF() thiếu giá trị khi điều kiện đúng.");
    const conditionMatches = evaluateBranch && asBoolean(condition);
    const valueIfTrue = this.parseConditional(conditionMatches);
    this.expect(",", "Hàm IF() thiếu giá trị khi điều kiện sai.");
    const valueIfFalse = this.parseConditional(evaluateBranch && !conditionMatches);
    this.expect(")", "Thiếu dấu ) đóng hàm IF().");
    if (!evaluateBranch) return null;
    return conditionMatches ? valueIfTrue : valueIfFalse;
  }

  private evaluateFunction(name: string, args: ExpressionValue[]): ExpressionValue {
    const normalizedName = name.toLowerCase();
    const arityMessage = getFunctionArityMessage(name, args.length);
    if (arityMessage) throw new Error(arityMessage);

    if (normalizedName === "today") return getTodayIsoDate();
    if (normalizedName === "isnull") return args[0] === null;
    if (normalizedName === "datediff") {
      const startDate = asDate(args[0], "Hàm DATEDIFF");
      const endDate = asDate(args[1], "Hàm DATEDIFF");
      return Math.trunc((endDate - startDate) / 86_400_000);
    }
    if (normalizedName === "round") {
      const value = asNumber(args[0], "Hàm ROUND");
      const decimals = args.length === 2 ? asNumber(args[1], "Hàm ROUND") : 0;
      if (!Number.isInteger(decimals) || Math.abs(decimals) > 15) {
        throw new Error("Tham số decimals của ROUND() phải là số nguyên từ -15 đến 15.");
      }
      const factor = 10 ** decimals;
      return Math.round((value + Number.EPSILON) * factor) / factor;
    }
    if (normalizedName === "ceiling" || normalizedName === "floor") {
      const value = asNumber(args[0], `Hàm ${name}`);
      const multiple = args.length === 2 ? Math.abs(asNumber(args[1], `Hàm ${name}`)) : 1;
      if (multiple === 0) throw new Error(`Tham số multiple của ${name.toUpperCase()}() phải khác 0.`);
      const rounded = normalizedName === "ceiling"
        ? Math.ceil(value / multiple)
        : Math.floor(value / multiple);
      return rounded * multiple;
    }
    if (normalizedName === "coalesce") return args.find((value) => value !== null) ?? null;
    if (normalizedName === "clamp") {
      if (args.length !== 3) throw new Error("Hàm clamp() cần đúng 3 tham số.");
      return Math.min(
        asNumber(args[2], "Hàm clamp"),
        Math.max(asNumber(args[1], "Hàm clamp"), asNumber(args[0], "Hàm clamp"))
      );
    }

    const numericFunctions: Record<string, (...values: number[]) => number> = {
      abs: Math.abs,
      ceil: Math.ceil,
      max: Math.max,
      min: Math.min
    };
    const fn = numericFunctions[normalizedName];
    if (!fn) throw new Error(`Simulator chưa hỗ trợ hàm ${name}().`);
    return fn(...args.map((value) => asNumber(value, `Hàm ${name}`)));
  }
}

export function evaluateExpression(
  source: string,
  values: Record<string, ExpressionValue>
): ExpressionValue {
  const { tokens, issues } = tokenize(source);
  const lexicalError = issues.find((issue) => issue.severity === "error");
  if (lexicalError) throw new Error(lexicalError.message);
  return new EvaluationParser(tokens, values).evaluate();
}
