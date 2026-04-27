import * as XLSX from "xlsx";

export interface CityRow {
  city_name: string;
  year: string;
  base_min: number;
  base_max: number;
  rate: number;
}

export interface SalaryRow {
  employee_id: string;
  employee_name: string;
  month: string;
  salary_amount: number;
}

export interface ParseResult {
  cities: CityRow[];
  salaries: SalaryRow[];
  cityErrors: string[];
  salaryErrors: string[];
}

function isValidYear(v: unknown): v is string {
  return typeof v === "string" && /^\d{4}$/.test(v);
}

function isValidMonth(v: unknown): v is string {
  return typeof v === "string" && /^\d{6}$/.test(v);
}

function validateCity(row: Record<string, unknown>, idx: number): { data: CityRow | null; error: string | null } {
  const city_name = row.city_name;
  const year = row.year;
  const base_min = row.base_min;
  const base_max = row.base_max;
  const rate = row.rate;

  if (!city_name || typeof city_name !== "string") return { data: null, error: `行 ${idx + 2}: city_name 为空或非文本` };
  if (!year || !isValidYear(String(year))) return { data: null, error: `行 ${idx + 2}: year 不是4位数字字符串` };
  if (base_min == null || isNaN(Number(base_min)) || Number(base_min) <= 0) return { data: null, error: `行 ${idx + 2}: base_min 非正整数` };
  if (base_max == null || isNaN(Number(base_max)) || Number(base_max) <= 0) return { data: null, error: `行 ${idx + 2}: base_max 非正整数` };
  if (Number(base_min) >= Number(base_max)) return { data: null, error: `行 ${idx + 2}: base_min >= base_max` };
  if (rate == null || isNaN(Number(rate)) || Number(rate) <= 0 || Number(rate) >= 1) return { data: null, error: `行 ${idx + 2}: rate 不在 (0,1) 范围` };

  return {
    data: {
      city_name: String(city_name),
      year: String(year),
      base_min: Number(base_min),
      base_max: Number(base_max),
      rate: Number(rate),
    },
    error: null,
  };
}

function validateSalary(row: Record<string, unknown>, idx: number): { data: SalaryRow | null; error: string | null } {
  const employee_id = row.employee_id;
  const employee_name = row.employee_name;
  const month = row.month;
  const salary_amount = row.salary_amount;

  if (!employee_id || typeof employee_id !== "string") return { data: null, error: `行 ${idx + 2}: employee_id 为空或非文本` };
  if (!employee_name || typeof employee_name !== "string") return { data: null, error: `行 ${idx + 2}: employee_name 为空或非文本` };
  if (!month || !isValidMonth(String(month))) return { data: null, error: `行 ${idx + 2}: month 不是6位 YYYYMM 格式` };
  if (salary_amount == null || isNaN(Number(salary_amount)) || Number(salary_amount) <= 0) return { data: null, error: `行 ${idx + 2}: salary_amount 非正整数` };

  return {
    data: {
      employee_id: String(employee_id),
      employee_name: String(employee_name),
      month: String(month),
      salary_amount: Number(salary_amount),
    },
    error: null,
  };
}

function parseSheet<T>(
  sheet: XLSX.WorkSheet,
  validator: (row: Record<string, unknown>, idx: number) => { data: T | null; error: string | null }
): { valid: T[]; errors: string[] } {
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet);
  const valid: T[] = [];
  const errors: string[] = [];

  rows.forEach((row, idx) => {
    const result = validator(row, idx);
    if (result.data) {
      valid.push(result.data);
    } else if (result.error) {
      errors.push(result.error);
    }
  });

  return { valid, errors };
}

export function parseExcelSingleFile(buffer: Buffer): ParseResult {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const citySheet = workbook.Sheets["cities"];
  const salarySheet = workbook.Sheets["salaries"];

  if (!citySheet) return { cities: [], salaries: [], cityErrors: ["缺少名为 cities 的 Sheet"], salaryErrors: [] };
  if (!salarySheet) return { cities: [], salaries: [], cityErrors: [], salaryErrors: ["缺少名为 salaries 的 Sheet"] };

  const cityResult = parseSheet(citySheet, validateCity);
  const salaryResult = parseSheet(salarySheet, validateSalary);

  return {
    cities: cityResult.valid,
    salaries: salaryResult.valid,
    cityErrors: cityResult.errors,
    salaryErrors: salaryResult.errors,
  };
}

export function parseExcelSeparateFiles(cityBuffer: Buffer | null, salaryBuffer: Buffer | null): ParseResult {
  const result: ParseResult = { cities: [], salaries: [], cityErrors: [], salaryErrors: [] };

  if (cityBuffer) {
    const workbook = XLSX.read(cityBuffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const cityResult = parseSheet(sheet, validateCity);
    result.cities = cityResult.valid;
    result.cityErrors = cityResult.errors;
  } else {
    result.cityErrors = ["未提供城市标准文件"];
  }

  if (salaryBuffer) {
    const workbook = XLSX.read(salaryBuffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const salaryResult = parseSheet(sheet, validateSalary);
    result.salaries = salaryResult.valid;
    result.salaryErrors = salaryResult.errors;
  } else {
    result.salaryErrors = ["未提供工资数据文件"];
  }

  return result;
}
