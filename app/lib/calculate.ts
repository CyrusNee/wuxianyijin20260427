import { supabase } from "./supabase";

export interface CalculationResult {
  employee_id: string;
  employee_name: string;
  avg_salary: number;
  contribution_base: number;
  company_fee: number;
}

export async function calculate(cityName: string = "佛山"): Promise<CalculationResult[]> {
  // 1. 读取工资数据
  const { data: salaries, error: salaryError } = await supabase
    .from("salaries")
    .select("employee_id, employee_name, month, salary_amount");

  if (salaryError) throw new Error(`读取工资数据失败: ${salaryError.message}`);
  if (!salaries || salaries.length === 0) throw new Error("工资数据为空，请先上传数据");

  // 2. 按员工分组，计算月均工资
  const employeeMap = new Map<
    string,
    { employee_name: string; totalSalary: number; months: string[] }
  >();

  for (const row of salaries) {
    const key = row.employee_id;
    const existing = employeeMap.get(key);
    if (existing) {
      existing.totalSalary += row.salary_amount;
      existing.months.push(row.month);
    } else {
      employeeMap.set(key, {
        employee_name: row.employee_name,
        totalSalary: row.salary_amount,
        months: [row.month],
      });
    }
  }

  // 3. 确定使用频次最多的年份
  const yearCount = new Map<string, number>();
  for (const row of salaries) {
    const year = row.month.substring(0, 4);
    yearCount.set(year, (yearCount.get(year) || 0) + 1);
  }
  let mostFrequentYear = "";
  let maxCount = 0;
  for (const [year, count] of yearCount) {
    if (count > maxCount) {
      maxCount = count;
      mostFrequentYear = year;
    }
  }

  // 4. 获取城市标准
  const { data: cityData, error: cityError } = await supabase
    .from("cities")
    .select("base_min, base_max, rate")
    .eq("city_name", cityName)
    .eq("year", mostFrequentYear)
    .single();

  if (cityError) throw new Error(`读取城市标准失败: ${cityError.message}`);
  if (!cityData) throw new Error(`未找到 ${cityName} ${mostFrequentYear} 年的城市标准`);

  const { base_min, base_max, rate } = cityData;

  // 5. 计算每位员工的结果
  const results: CalculationResult[] = [];

  for (const [employeeId, info] of employeeMap) {
    const avgSalary = info.totalSalary / info.months.length;

    let contributionBase: number;
    if (avgSalary < base_min) {
      contributionBase = base_min;
    } else if (avgSalary > base_max) {
      contributionBase = base_max;
    } else {
      contributionBase = avgSalary;
    }

    const companyFee = contributionBase * rate;

    results.push({
      employee_id: employeeId,
      employee_name: info.employee_name,
      avg_salary: Math.round(avgSalary * 100) / 100,
      contribution_base: Math.round(contributionBase * 100) / 100,
      company_fee: Math.round(companyFee * 100) / 100,
    });
  }

  // 6. 清空并写入结果表
  const { error: deleteError } = await supabase.from("results").delete().neq("id", 0);
  if (deleteError) throw new Error(`清空结果表失败: ${deleteError.message}`);

  const { error: insertError } = await supabase.from("results").insert(results);
  if (insertError) throw new Error(`写入结果失败: ${insertError.message}`);

  return results;
}
