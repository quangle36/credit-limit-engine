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
  { name: "abs", signature: "abs(number)", description: "Giá trị tuyệt đối" },
  { name: "ceil", signature: "ceil(number)", description: "Làm tròn lên" },
  { name: "floor", signature: "floor(number)", description: "Làm tròn xuống" },
  { name: "round", signature: "round(number)", description: "Làm tròn số" },
  { name: "min", signature: "min(number, ...numbers)", description: "Giá trị nhỏ nhất" },
  { name: "max", signature: "max(number, ...numbers)", description: "Giá trị lớn nhất" },
  { name: "coalesce", signature: "coalesce(value, fallback)", description: "Giá trị đầu tiên khác null" },
  { name: "clamp", signature: "clamp(number, min, max)", description: "Giới hạn giá trị trong một khoảng" },
  { name: "map", signature: "map(value, mappingTable)", description: "Ánh xạ giá trị theo bảng" }
] as const;

export const OPERATOR_GROUPS = [
  { label: "Nhóm", tokens: ["(", ")", ","] },
  { label: "Số học", tokens: ["+", "-", "*", "/", "%", "^"] },
  { label: "So sánh", tokens: ["=", "==", "!=", "<>", ">", ">=", "<", "<="] },
  { label: "Logic", tokens: ["and", "or", "not", "&&", "||", "!"] },
  { label: "Điều kiện", tokens: ["if … then … else …", "in (…)" , "not in (…)" , "is null", "is not null"] }
] as const;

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
      tokens.push({ kind: KEYWORDS.has(normalized) && !value.startsWith("@") ? "keyword" : "identifier", value, start, end: index });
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
    if (this.matches("if")) {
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
    if (token.kind === "identifier") {
      this.advance();
      const code = token.value.replace(/^@/, "");
      if (this.matches("(")) {
        const isKnownFunction = EXPRESSION_FUNCTIONS.some((item) => item.name === code.toLowerCase());
        if (!isKnownFunction) {
          this.issues.push({ message: `Hàm ${code}() chưa được hỗ trợ.`, severity: "warning", start: token.start, end: token.end });
        }
        if (!this.matches(")")) {
          this.parseConditional();
          while (this.matches(",")) this.parseConditional();
          this.expect(")", `Thiếu dấu ) đóng hàm ${code}().`);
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
        .filter((token) => token.kind === "identifier")
        .filter((token, index) => tokens[index + 1]?.value !== "(")
        .map((token) => token.value.replace(/^@/, ""))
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
    if (!this.matches("if")) return this.parseOr(evaluateBranch);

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
    if (token.kind === "identifier") {
      const code = token.value.replace(/^@/, "");
      if (this.matches("(")) {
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

  private evaluateFunction(name: string, args: ExpressionValue[]): ExpressionValue {
    const normalizedName = name.toLowerCase();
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
      floor: Math.floor,
      max: Math.max,
      min: Math.min,
      round: Math.round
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
